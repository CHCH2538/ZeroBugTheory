# Motion rules

The detailed rules behind the `m-*` classes. The class list and where each one goes in this app are in the skill's main file.

The goal is an interface that feels made with care, not one that shows off. Good motion here is short, small and tied to something that just happened.

## Rules

**Duration**
- Press 100ms. Hover and colour 150ms. Enter and expand 250ms. The result reveal 400ms. Nothing longer.
- Exits are faster than entrances.
- Anything the user triggers many times in a row stays at 150ms or less.

**Easing**
- Entering, leaving, and anything responding to the user: `--ease-out`.
- Moving across the screen: `--ease-in-out`.
- `linear` only for spinners and shimmer.
- Never ease-in. A slow start makes the interface feel late.
- Never `transition: all`. Name the properties.
- For anything the user can trigger again mid-animation (hover, press, toggle), use a transition, not keyframes, so it can reverse smoothly.

**Distance and scale**
- Travel 4 to 8px. Larger moves look like a slideshow.
- Scale from 0.96 or above, never from 0.
- A popover or menu grows from the control that opened it (`transform-origin`).

**What to animate**
- Only `opacity` and `transform`. For height, use `m-expand`.
- Not `width`, `height`, `top`, `left`, `margin`, `box-shadow` or `filter: blur`.

**Stagger**
- 40ms apart, at most 6 items, then the rest arrive together.
- One staggered group per screen.

**Restraint**
- If removing an animation loses no information, remove it.
- No scroll-triggered reveals, parallax, background canvas, cursor effects, or looping decoration.
- No hover lift on cards. Hover changes colour or border only.
- Text the user is reading never moves.

## Libraries

- CSS first. The classes above cover this app.
- In a React project, add `motion` (`import { motion, AnimatePresence } from "motion/react"`) only for an exit animation on unmount or a shared-layout move that CSS cannot do. Read its installed docs first, and feed it the token values.
- Do not add GSAP, Lottie, anime.js or a WebGL library.

## Performance

- Motion must stay smooth on the demo laptop while model calls are in flight. Check it there.
- Do not animate more than about 20 elements at once.
- Use `will-change` only on an element that is about to animate, and remove it afterwards.

## Reduced motion

`tokens.css` and `motion.css` already handle `prefers-reduced-motion`: opacity fades stay, movement, shake and shimmer are removed. Nothing may depend on an animation finishing. Do not wait on `animationend` to show content.

## Check

1. Run the full flow and watch it once at normal speed. Nothing should make you wait.
2. Run it again with reduced motion turned on in the OS. Everything still works.
3. Click the main button ten times fast. No animation queues up or stutters.
