import { useContext } from "react";

import { WorldViewHeaderActionContext } from "./worldViewHeaderActionContext";

export function useWorldViewHeaderAction() {
  return useContext(WorldViewHeaderActionContext);
}
