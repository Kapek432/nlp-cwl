import data from "./examples.json";
import type { BuilderState } from "../domain/types";
export const examples = data as { text: string; state: BuilderState }[];
