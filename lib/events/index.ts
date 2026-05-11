import z from "zod";
import { jsonParser as json } from "./shared";
import localRawJson from '../../brisbane-city-council-events.json'

let onlineMode = true;
let rawData;

try {
    const response = await fetch('https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/brisbane-city-council-events/exports/json?limit=-1&timezone=Australia%2FBrisbane&use_labels=false&compressed=false&epsg=4326&apikey=05dcd0738183e9cfab0455d25da01a095861060d7871867ca8a9f68c');
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    rawData = await response.json();
} catch (error) {
    console.error("Online unreachable or failed, resorting to offline mode:", error);
    onlineMode = false;
    rawData = localRawJson;
}

const jsonData = json.parse(rawData);

// // Only run this if we are running 'bun lib/events.ts' directly
// // @ts-expect-error: 'main' is a Bun-specific property not recognized by standard TS
// if (import.meta.main) {
//     console.log(jsonData.length)
//     // console.log(json.parse(rawjson).find(e => e.subject === "Ellis and the Night Orchestra - Tiny Stages Series"))
// }

export {
    jsonData as default,
    json as jsonType
}