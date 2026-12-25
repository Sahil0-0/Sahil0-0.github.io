import type { Picture } from "@/app/config/docs";

const steps = [
  { label: "Signed up", width: "85%", color: "#3158bd" },
  { label: "Submitted", width: "68%", color: "#80bcae" },
  { label: "Approved", width: "51%", color: "#e7b95e" },
  { label: "Joined", width: "34%", color: "#e36b47" },
];

function Line({ width, color }: { width: string; color?: string }) {
  return <span className="drawing-line" style={{ width, background: color }} />;
}

function Review() {
  return (
    <>
      <div className="drawing-row">
        <span className="drawing-face" />
        <span className="grid w-2/5 gap-[0.5em]">
          <Line width="70%" color="#cfc7d3" />
          <Line width="100%" />
        </span>
        <span className="drawing-badge">Pending</span>
      </div>
      <div className="drawing-fill" />
      <div className="drawing-steps">
        {steps.map(({ label, ...line }) => (
          <div key={label}>
            {label}
            <Line {...line} />
          </div>
        ))}
      </div>
      <div className="drawing-row justify-end">
        <span className="drawing-button drawing-button-quiet">Reject</span>
        <span className="drawing-button">Approve</span>
      </div>
    </>
  );
}

function Form() {
  return (
    <>
      <div>
        <strong>Title</strong>
        <div className="drawing-box mt-[0.4em]">
          <Line width="45%" color="#cfc7d3" />
        </div>
      </div>
      <div>
        <strong>Application link</strong>
        <div className="drawing-box drawing-box-wrong mt-[0.4em]">&nbsp;</div>
        <p className="mt-[0.4em] text-[#c23a22]">This is a required field</p>
      </div>
      <div className="drawing-row mt-auto">
        <span className="drawing-box">Manual</span>
        <span className="drawing-box">Immediate</span>
        <span className="drawing-button ml-auto">Publish</span>
      </div>
    </>
  );
}

function Event() {
  return (
    <>
      <div className="drawing-fill bg-[#503e5b]!" />
      <div className="drawing-row">
        <span className="drawing-button">Show 1</span>
        <span className="drawing-button drawing-button-quiet">Show 2</span>
        <span className="drawing-button drawing-button-quiet">Show 3</span>
      </div>
      {["60%", "42%"].map((width) => (
        <div key={width} className="drawing-box drawing-row justify-between">
          <Line width={width} color="#cfc7d3" />
          <Line width="14%" color="#80bcae" />
        </div>
      ))}
    </>
  );
}

function Polish() {
  return (
    <div className="drawing-row flex-1 items-stretch!">
      <div className="drawing-box grid w-[48%] content-center gap-[0.9em]">
        {["90%", "70%", "82%", "55%"].map((width) => (
          <Line key={width} width={width} />
        ))}
      </div>
      <div className="drawing-box grid w-[48%] place-content-center text-center">
        <strong>Nothing here yet</strong>
      </div>
    </div>
  );
}

const drawings: Partial<Record<Picture, () => React.ReactNode>> = {
  review: Review,
  form: Form,
  event: Event,
  polish: Polish,
};

export function isDrawing(name: Picture) {
  return name in drawings;
}

export function Drawing({ name }: { name: Picture }) {
  const Content = drawings[name];
  return Content ? (
    <div aria-hidden className="drawing">
      <Content />
    </div>
  ) : null;
}
