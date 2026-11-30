# Supabase with pgvector

## Schema template

Adjust column names to the data. The vector dimension must equal the embedding model's output dimension.

```sql
create extension if not exists vector with schema extensions;

create table if not exists tickets (
  id          text primary key,
  description text,
  category    text,
  state       text,
  lat         double precision,
  lng         double precision,
  created_at  timestamptz,
  closed_at   timestamptz,
  photo_url   text,
  embedding   extensions.vector(1536)
);

-- No policies on purpose: only the server's secret key can read or write.
alter table tickets enable row level security;

create index if not exists tickets_embedding_idx
  on tickets using hnsw (embedding extensions.vector_cosine_ops);

create or replace function match_tickets(
  query_embedding extensions.vector(1536),
  match_count     int default 10,
  filter_state    text default null
)
returns table (
  id text, description text, category text, state text,
  lat double precision, lng double precision,
  created_at timestamptz, closed_at timestamptz,
  similarity float
)
language sql stable
set search_path = public, extensions
as $$
  select t.id, t.description, t.category, t.state, t.lat, t.lng,
         t.created_at, t.closed_at,
         1 - (t.embedding <=> query_embedding) as similarity
  from tickets t
  where t.embedding is not null
    and (filter_state is null or t.state = filter_state)
  order by t.embedding <=> query_embedding
  limit match_count;
$$;
```

Notes:
- `<=>` is cosine distance. Similarity is `1 - distance`.
- The index is used only with `order by ... <=> ... limit n`.
- HNSW on the `vector` type supports at most 2000 dimensions. For a larger model, request fewer dimensions from the embedding API or use `halfvec`.
- For "near this place", add `lat between $a and $b and lng between $c and $d` parameters. Do not install PostGIS for this.

## Calling it

Server code only.

```ts
const { data, error } = await supabase.rpc('match_tickets', {
  query_embedding: vector,   // number[]
  match_count: 10,
  filter_state: null,
});
```

```python
res = supabase.rpc("match_tickets", {
    "query_embedding": vector, "match_count": 10, "filter_state": None,
}).execute()
```

Always check `error`. An empty array with no error usually means the wrong key (see below), not "no similar rows".

## Keys

- The server uses the secret key (`sb_secret_...`; older projects call it `service_role`). Read it from an environment variable.
- It never goes in browser code and never in a variable with a public prefix (`NEXT_PUBLIC_`, `VITE_`).
- The browser does not talk to Supabase in this app. It calls the app's own server route.
- With row level security on and no policies, the publishable (anon) key reads zero rows. That is intended.

## Migrations

- Keep SQL in `supabase/migrations/`. Create a file with `supabase migration new <name>`.
- Apply with `supabase db push` after `supabase link --project-ref <ref>`.
- Never run `supabase db reset` against the hosted project.

## Embedding job

A standalone script, safe to stop and rerun:

1. Select rows where `embedding is null`, 100 to 200 at a time.
2. Embed the batch in one API call.
3. Update each row's `embedding` by `id`.
4. Print progress every batch. On a rate-limit error wait and retry that batch.
5. Stop when no rows are left.

Start it in the background at the beginning of the session. Check progress with:

```sql
select count(*) filter (where embedding is not null) as embedded, count(*) as total from tickets;
```

## Loading data

- Upsert by primary key so reloading is safe.
- Insert in batches of about 500 rows.
- Record the source and download date of every dataset in the README.

## Common failures

- `different vector dimensions`: the query vector and the column were made with different models or sizes.
- `operator does not exist: extensions.vector <=> ...`: the function is missing `set search_path = public, extensions`.
- Slow first query: the index is still building, or the query has no `limit`.
