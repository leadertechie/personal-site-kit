import { configureR2Logging } from '../telemetry-init.js';
import { WebsitePrerender } from './website-prerender';
export { WebsitePrerender };
export type { PrerenderOptions } from './website-prerender';

// Default worker export using WebsitePrerender
const defaultPrerender = new WebsitePrerender();

export function initLogging(env?: any) { configureR2Logging(env); }
export default defaultPrerender;
