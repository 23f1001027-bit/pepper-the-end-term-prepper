import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA4 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "face-review": L(
    "Judging others' work sharpens your own sense of what 'good' looks like.",
    "Picking the more convincing morph and noticing exactly why it works.",
    "Peer review is a cheap, scalable way to judge quality where no automatic check exists.",
    "A design team votes on two ad drafts before choosing one to launch.",
  ),
  "food-court": L(
    "What's best for you alone can hurt everyone, yourself included.",
    "Deep discounts win customers this month but shrink the whole court's profit.",
    "Markets reward balancing competition with long-term shared health.",
    "Airlines in a price war all end up losing money on the same route.",
  ),
  "time-use-poster": L(
    "A team has to agree on one clear story, not show every chart it made.",
    "Choosing the single chart that best explains how people spend their day.",
    "In data work, the hardest part is often deciding what matters and saying it simply.",
    "An analytics team presents one key finding to leadership instead of a 40-slide deck.",
  ),
  "roe-ideas": L(
    "Designing a fair question makes you think about what skills really matter.",
    "A task where human judgement adds something an agent can't just run through.",
    "As AI does more routine work, valuing human contribution is a real design problem.",
    "A hiring team redesigns its take-home test so it can't be solved by an AI tool alone.",
  ),
};
