// @uor-foundation/uor-addr, the library Q's host labels with, as a browser loads it here.
//
// It is published as one module that awaits its WebAssembly at the top level. Bundling that would
// raise the JavaScript target of the whole site, so it is shipped as its own file, untouched, and
// loaded by the browser as a module when Q is first used.
import url from "@uor-foundation/uor-addr?url";
import type { Addressing } from "./client";

export const loadAddressing = (): Promise<Addressing> => import(/* @vite-ignore */ url);
