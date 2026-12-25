/**
 * WebMCP: what an AI agent in the visitor's browser can do on this site. The
 * agent works in the open page, so the visitor sees every step. No tool sends
 * anything: the visitor sends the form and pays the donation.
 *
 * The interface is an experiment. Chrome has `document.modelContext`, the
 * specification has renamed it to `window.toolManager`, so both forms are here.
 * https://developer.chrome.com/docs/ai/webmcp
 * https://webmachinelearning.github.io/webmcp
 */
interface Tool {
  name: string;
  title: string;
  description: string;
  inputSchema: object;
  readOnly: boolean;
  execute: (input: Record<string, unknown>) => Promise<string> | string;
}

interface Registry {
  registerTool: (tool: object) => Promise<void> | void;
}

const { toolManager } = window as { toolManager?: Registry };
const { modelContext } = document as { modelContext?: Registry };

function register({ name, execute, readOnly, ...text }: Tool) {
  return toolManager
    ? toolManager.registerTool({
        name,
        execute,
        naturalLanguageProperties: {
          ...text,
          outputSchema: { type: "string" },
          annotations: {
            effectHint: readOnly ? "none" : "modifies",
            outputTrustHint: "trusted",
            audienceHint: "user",
          },
        },
      })
    : modelContext?.registerTool({
        name,
        execute,
        ...text,
        annotations: { readOnlyHint: readOnly },
      });
}

/** An agent does not get the message of an exception, so a failure is a text. */
async function read(path: string): Promise<string> {
  const response = await fetch(path);
  return response.ok ? response.text() : `There is nothing at ${path}.`;
}

const open = (dialog: "contact" | "donation", detail: object) =>
  document.dispatchEvent(new CustomEvent(`open-${dialog}-modal`, { detail }));

const topics = Array.from(
  document.querySelectorAll<HTMLOptionElement>(
    "#program option:not([disabled])",
  ),
);

const tools: Tool[] = [
  {
    name: "get_overview",
    title: "About Telperion",
    description:
      "Overview of Telperion, a Czech non-profit with climate education programs, as Markdown: programs with their length and audience, contact details, donation account and a list of articles. Start here.",
    inputSchema: { type: "object", properties: {} },
    readOnly: true,
    execute: () =>
      read(
        document.documentElement.lang === "en" ? "/en/llms.txt" : "/llms.txt",
      ),
  },
  {
    name: "read_article",
    title: "Read an article",
    description:
      "Full text of one article on this site, as Markdown. Take its address from get_overview.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Address of the article" },
      },
      required: ["url"],
    },
    readOnly: true,
    execute: ({ url }) => {
      const { pathname } = new URL(String(url), location.origin);
      return read(pathname.replace(/(\.md)?$/, ".md"));
    },
  },
  {
    name: "open_contact_form",
    title: "Open the contact form",
    description:
      "Opens the contact form for the visitor and fills in the given values, for example to ask for a program at a school. It does not send the form.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Name of the person or school" },
        email: { type: "string" },
        phone: { type: "string" },
        program: {
          type: "string",
          enum: topics.map(({ value }) => value),
          description: topics
            .map(({ value, text }) => `${value}: ${text}`)
            .join("; "),
        },
        message: { type: "string" },
      },
    },
    readOnly: false,
    execute: (values) => {
      open("contact", values);
      return "The form is open. Ask the visitor to check it and to send it.";
    },
  },
  {
    name: "open_donation",
    title: "Open the donation window",
    description:
      "Shows the visitor the account number and a QR code for a Czech banking app. It does not pay anything.",
    inputSchema: {
      type: "object",
      properties: {
        amount: { type: "number", minimum: 1, description: "Amount in CZK" },
      },
    },
    readOnly: false,
    execute: (values) => {
      open("donation", values);
      return "The donation window is open. The visitor pays in a banking app.";
    },
  },
];

await Promise.allSettled(tools.map(async (tool) => register(tool)));

export {};
