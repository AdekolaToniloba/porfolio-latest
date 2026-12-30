import { Picture } from '@/components/ui/picture';
import { BuildDemo } from './build-demo';
import { Code } from './code';
import { Flight } from './flight';
import { SlabDemo } from './slab-demo';
import { Study } from './study-shell';

const BUTTON = `
<Button
  className="bg-[#FFDE59] text-black border-2 border-black
    rounded-none font-bold transition-all
    shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
    hover:shadow-none
    hover:translate-x-1 hover:translate-y-1"
>
`;

const CARD = `
{/* Static shadow (doesn't flip) */}
<div
  className="absolute inset-0 bg-black/20
    translate-x-2 translate-y-2"
/>

<motion.div
  className="relative h-full w-full"
  animate={{ rotateY: isFlipped ? 180 : 0 }}
  transition={{ type: "spring", stiffness: 260, damping: 20 }}
  style={{ transformStyle: "preserve-3d" }}
>
  <div
    className="absolute inset-0"
    style={{ backfaceVisibility: "hidden" }}
  >
    {front}
  </div>
  <div
    className="absolute inset-0"
    style={{
      backfaceVisibility: "hidden",
      transform: "rotateY(180deg)",
    }}
  >
    {back}
  </div>
</motion.div>
`;

const STREAM = `
ws.onmessage = (event) => {
  const data: LogStreamMessage = JSON.parse(event.data);

  if (data.type === "log" && data.timestamp && data.message) {
    const newLog: LogEntry = {
      timestamp: new Date(data.timestamp),
      severity:
        (data.severity?.toLowerCase() as LogEntry["severity"]) || "info",
      message: data.message,
    };
    setLogs((prev) => [...prev, newLog]);
  } else if (data.type === "status") {
    setStreamStatus(\`\${data.deploymentStatus} - \${data.buildStatus}\`);
  } else if (data.type === "complete") {
    setStreamStatus(\`Complete: \${data.buildStatus}\`);
    ws.close();
  }
};

ws.onclose = (event) => {
  if (event.code !== 1000 && autoStream) {
    retryTimeoutRef.current = setTimeout(startStream, 3000);
  }
};
`;

const SWAP = `
const newVersion = await notebookService.replaceActiveModel(
  notebookId,
  file
);

if (deploymentId) {
  await deploymentService.reloadModel(deploymentId);
}

await fetchModels();
`;

const CONFIG = `
export const APP_CONFIG = {
  API_URL: "https://…us-central1.run.app",

  get WS_URL() {
    const protocol = this.API_URL.startsWith("https")
      ? "wss:"
      : "ws:";
    const host = this.API_URL.replace(/^https?:\\/\\//, "");
    return \`\${protocol}//\${host}\`;
  },
} as const;
`;

const UPLOAD = `
const formData = new FormData();
formData.append("notebook_file", notebookFile);
if (modelFile) formData.append("model_file", modelFile);

const url = \`\${baseURL}/api/v1/notebooks/upload\`;
const response = await fetch(url, {
  method: "POST",
  // No Content-Type here. The browser adds it.
  headers: { Authorization: \`Bearer \${token}\` },
  body: formData,
});
`;

export function Aether() {
  return (
    <Study
      id="aether"
      tone="sun"
      lead="Aether turns Jupyter notebooks into APIs on Google Cloud Run. We made it for a Codematics hackathon, and I built the frontend."
      facts={[
        ['Role', 'Frontend engineer'],
        ['When', 'November 2025'],
        ['Built with', 'Next.js 16, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Zustand'],
        [
          'See it',
          <span key="see">
            <a href="https://aether-860155021919.us-central1.run.app/" target="_blank" rel="noopener">
              Live site
            </a>{' '}
            and{' '}
            <a href="https://github.com/AdekolaToniloba/notebook-deployer-fe" target="_blank" rel="noopener">
              source
            </a>
          </span>,
        ],
      ]}
      shotAlt="Aether home page: Deploy notebooks in seconds."
      note="the-build-is-running"
    >
      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>What it does</h2>
            <p>
              Aether is for data scientists who have a model in a Jupyter notebook and want an API other
              people can call. You choose the notebook, and the trained model if you have one, pick a region
              and press Launch Deployment. Aether uploads the files, analyses the notebook and builds it into
              a service on Cloud Run.
            </p>
            <p>
              You can watch the build while it runs. Once it’s live you get a link to its Swagger docs, where
              you can try the API from your browser. You can also push the generated code to a new GitHub
              repo.
            </p>
            <p>I worked on Aether with Ifihanagbara Olusheye.</p>
          </div>
          <figure className="shot framed">
            <Picture
              src="/lagoon/img/aether-deploy.webp"
              width={2160}
              height={1410}
              quality={85}
              sizes="(max-width: 820px) 90vw, 42vw"
              alt="Aether’s New Deployment page, on the upload step, with one box for the notebook and one for the model."
            />
          </figure>
        </div>
      </section>

      <Flight />

      <section className="paper c-sec">
        <div className="wrap">
          <h2>The brutalist UI</h2>
          <div className="cols wide">
            <div>
              <p>
                I wanted to get away from the usual enterprise dashboard look, so I went with brutalism. Most
                of the interface is made from a thick black border, a flat colour and a hard black shadow. The
                text is monospace and often in heavy capitals.
              </p>
              <p>The shadow is a CSS box shadow with no blur, set a few pixels down and to the right.</p>
            </div>
            <div>
              <p>
                On hover, many of the buttons move four pixels into their own shadow and the shadow
                disappears, as if you’d pushed the button flat. The large links on the dashboard lift up
                instead.
              </p>
              <p>
                On a deployment’s own page, the status block is green when the service is live, pink when it
                has failed and yellow for anything else.
              </p>
            </div>
          </div>
          <div className="duo c-shots">
            <figure className="shot framed">
              <Picture
                src="/lagoon/img/aether-service.webp"
                width={2160}
                height={1500}
                quality={85}
                sizes="(max-width: 820px) 64vw, 70vw"
                alt="A deployment page in Aether: a green Deployed block, the service address, model versions and a blue panel of actions."
              />
            </figure>
            <figure className="phone">
              <Picture
                src="/lagoon/img/aether-phone.webp"
                width={780}
                height={1688}
                quality={85}
                sizes="(max-width: 820px) 25vw, 18vw"
                alt="The same page on a phone, with the actions directly under the status."
              />
            </figure>
          </div>
          <p className="c-note">Aether on desktop and mobile, with sample data.</p>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Cards that flip</h2>
            <p>
              The numbers on the dashboard are cards you can click to see more detail on the back. Each one
              has two faces in the same spot. The back starts out turned 180 degrees, and a face is hidden
              whenever it points away from you. Clicking spins the pair together.
            </p>
            <p>
              I kept the shadow outside the part that spins, so it stays where it is when the card turns over.
            </p>
            <SlabDemo />
          </div>
          <div className="stack">
            <Code name="A button, from ModelManager.tsx" lang="tsx">
              {BUTTON}
            </Code>
            <Code name="FlipStatCard, shortened" lang="tsx">
              {CARD}
            </Code>
          </div>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Streaming the build log</h2>
            <p>
              As soon as the backend returns a deployment ID, the terminal opens. It requests the log lines
              collected so far and opens a WebSocket for the new ones. The server sends each line down that
              connection as it arrives, so the page doesn’t have to keep asking.
            </p>
            <p>
              Each message is a bit of JSON with a type. A log message becomes a new line, with a coloured
              label so you can spot warnings and errors. A status message changes the label above the
              terminal, and a complete message closes the connection.
            </p>
            <p>
              If the connection drops partway through, the terminal waits three seconds and opens another one.
              The heading on the deploy page can stay on “Build in progress” after the log has ended, though.
              When that happens you have to open Deployments to get the address.
            </p>
          </div>
          <BuildDemo />
        </div>
        <div className="wrap c-below">
          <Code name="use-deployment-logs.ts, shortened" lang="ts">
            {STREAM}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Swapping a model while the API is live</h2>
            <p>
              When you retrain a model, you don’t have to build and deploy everything again. You choose the
              new file on the deployment page, and it’s uploaded and made the active version. Aether then
              tells the service that’s already running to load it.
            </p>
          </div>
          <Code name="ModelManager.tsx, shortened" lang="ts">
            {SWAP}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>Uploading the notebook</h2>
            <p>
              The notebook and the model go up in one request. The browser puts a marker between them and
              names it in the Content-Type header, which is how the server tells the two files apart.
            </p>
            <p>
              My Axios client sent a JSON header by default, which would be wrong here. For this upload I used
              fetch with FormData and left Content-Type out, so the browser writes it.
            </p>
          </div>
          <Code name="notebooks.service.ts, shortened" lang="ts">
            {UPLOAD}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap two">
          <div>
            <h2>The API address that was undefined</h2>
            <p>
              Once the frontend was on Cloud Run, it didn’t know where the API was. Next.js copies
              NEXT_PUBLIC_ variables into the browser code while it builds. Cloud Run only sets them when the
              container starts, and by then the JavaScript has already been written.
            </p>
            <p>
              I spent 24 November trying to pass the address in at build time, first through Cloud Build and
              then through GitHub Actions. The next day, with the deadline close, I put the public address in
              a config file. The WebSocket address is worked out from it, so there’s only one place to change.
            </p>
          </div>
          <Code name="lib/config.ts, shortened" lang="ts">
            {CONFIG}
          </Code>
        </div>
      </section>

      <section className="paper c-sec">
        <div className="wrap">
          <h2>What we cut to make the deadline</h2>
          <p className="measure">
            I’d started with five Zustand stores. The notebook and deployment pages were already loading their
            own data, so on 24 November I deleted four of the stores and kept the one for login.
          </p>
        </div>
      </section>
    </Study>
  );
}
