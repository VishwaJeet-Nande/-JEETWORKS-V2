/** Shared by the form and the server, so both apply the same rules. */

export const CHANNELS = [
  { id: "opportunities", name: "Professional opportunities", topics: ["AI engineering roles", "Research opportunities", "Technical collaborations"], subject: "A role or research opportunity" },
  { id: "business", name: "Business and partnerships", topics: ["Product development", "Entrepreneurship", "Strategic partnerships"], subject: "A product or partnership" },
  { id: "ideas", name: "Ideas and conversations", topics: ["Technology", "Research", "Interesting ideas and discussions"], subject: "An idea to talk about" },
] as const;

/** The address already published on the site. */
export const EMAIL = "hello@jeetworks.site";

export type Fields = { name: string; email: string; subject: string; message: string };
export const LIMITS = { name: 80, email: 160, subject: 140, message: 4000 };

export function validate(f: Fields) {
  const errors: Partial<Fields> = {};
  if (f.name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(f.email.trim())) errors.email = "Enter an email address I can reply to.";
  if (f.subject.trim().length < 3) errors.subject = "Add a short subject.";
  if (f.message.trim().length < 10) errors.message = "Write at least 10 characters.";
  for (const key of Object.keys(LIMITS) as (keyof Fields)[])
    if (f[key].length > LIMITS[key]) errors[key] = `Keep this under ${LIMITS[key]} characters.`;
  return errors;
}
