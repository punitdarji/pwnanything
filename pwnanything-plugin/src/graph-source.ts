import { loadDomainGraph, loadGraph } from "@pwnanything/core";

export function graphSource(selection: string = "structural") {
  if (selection === "structural") {
    return { filename: "knowledge-graph.json", load: loadGraph, command: "/pwn" };
  }
  if (selection === "domain") {
    return { filename: "domain-graph.json", load: loadDomainGraph, command: "/pwn-domain" };
  }
  throw new Error(`Invalid graph selection "${selection}". Use structural or domain.`);
}
