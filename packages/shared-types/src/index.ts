import { z } from "zod";

export const detectedStateSchema = z.enum(["ON", "OFF", "UNKNOWN", "ERROR"]);
export const commandedStateSchema = z.enum(["ON", "OFF"]);
export const lightMessageSchema = z.object({
  projectId: z.literal("mina-digital-twin"), tentId: z.string().min(1), deviceId: z.string().min(1),
  deviceType: z.literal("lighting-circuit"), commandedState: commandedStateSchema,
  detectedState: detectedStateSchema, sensorHealthy: z.boolean(), sequence: z.number().int().nonnegative(),
  timestamp: z.string().datetime(), error: z.string().optional()
});
export const heartbeatSchema = z.object({tentId:z.string(),deviceId:z.string(),online:z.boolean(),wifiSignal:z.number().min(-120).max(0),uptimeSeconds:z.number().nonnegative(),timestamp:z.string().datetime()});
export type LightMessage = z.infer<typeof lightMessageSchema>;
export type Heartbeat = z.infer<typeof heartbeatSchema>;
export interface LightTwinState {deviceId:string;commandedState:"ON"|"OFF";detectedState:"ON"|"OFF"|"UNKNOWN"|"ERROR";lastValidDetectedState:"ON"|"OFF"|null;connected:boolean;sensorHealthy:boolean;sequence:number;lastUpdate:string|null;lastHeartbeat:string|null;wifiSignal:number|null;stateChangeCount:number;stale:boolean;error?:string;}
export interface TwinEvent {id:string;type:string;severity:"info"|"warning"|"error";message:string;timestamp:string;payload?:unknown;}
