import { useState } from "react";
import { getPublishedId, useEditState, useFormValue } from "sanity";

export function PublishedSlug(props) {
  const id = getPublishedId(useFormValue(["_id"]));
  const { published, ready } = useEditState(id, "article");
  const [approvedId, setApprovedId] = useState(null);
  const locked = !ready || (published?.slug?.current && approvedId !== id);
  return (
    <div>
      {published?.slug?.current && (
        <label style={{ display: "block", marginBottom: 10 }}>
          <input
            type="checkbox"
            disabled={props.readOnly}
            checked={approvedId === id}
            onChange={(e) => setApprovedId(e.target.checked ? id : null)}
          />{" "}
          Allow changing this published URL. Existing links will stop working.
        </label>
      )}
      {props.renderDefault({ ...props, readOnly: Boolean(props.readOnly || locked) })}
    </div>
  );
}
