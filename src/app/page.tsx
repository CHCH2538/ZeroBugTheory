// Placeholder screen. It only proves that the tokens, fonts and motion classes load.
// Replace it with the real flow: input, AI steps, result.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[var(--content-max)] flex-1 flex-col gap-[var(--space-6)] p-[var(--space-6)]">
      <header className="m-enter">
        <h1 className="t-h1" lang="en">ZeroBugTheory</h1>
        <p className="text-muted">โครงแอปพร้อมแล้ว ยังไม่มีขั้นตอน AI ในหน้านี้</p>
      </header>

      <section className="surface m-enter flex flex-col gap-[var(--space-4)]">
        <span className="t-label text-on-surface-muted" lang="en">SCAFFOLD / NO AI YET</span>
        <p className="t-body-lg">พื้นที่นี้จะแสดงขั้นตอนของ AI และผลลัพธ์</p>
        <button
          type="button"
          className="m-press self-start rounded-[var(--radius-control)] bg-accent px-[var(--space-4)] py-[var(--space-3)] font-semibold text-on-accent"
        >
          ปุ่มตัวอย่าง
        </button>
      </section>
    </main>
  );
}
