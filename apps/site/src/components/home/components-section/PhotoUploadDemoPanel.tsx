"use client";

import { useMemo, useState } from "react";
import { getDemoUrl } from "@/lib/utils";
import {
  isUploadState,
  quote,
  UPLOAD_HEARS,
  UPLOAD_STATES,
  type UploadState,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoStateSwitch } from "./ComponentDemoPanel";

/** A live FileUpload: the state switch hands it a photo, and the reader can add their own. */
export function PhotoUploadDemoPanel() {
  const [state, setState] = useState<UploadState>("empty");
  /* A new object per press, so choosing the same state again sends again. */
  const [request, setRequest] = useState<{ state: UploadState }>();
  const args = useMemo(() => (request ? { ...request } : undefined), [request]);
  return (
    <ComponentDemoPanel
      bar={
        <DemoStateSwitch
          label="FileUpload state"
          name="home-upload-state"
          options={UPLOAD_STATES}
          value={state}
          onValueChange={(value) => {
            if (!isUploadState(value)) return;
            setState(value);
            setRequest({ state: value });
          }}
        />
      }
      src={getDemoUrl("components-file-upload")}
      title="FileUpload preview"
      args={args}
      onReport={(report) => {
        if (isUploadState(report.state)) setState(report.state);
      }}
      handles={[
        "Choose files or drop them",
        "Checks the type, size and number",
        "Says why a file wasn't added",
        "A remove button for each file",
      ]}
      hears={quote(UPLOAD_HEARS[state])}
    />
  );
}
