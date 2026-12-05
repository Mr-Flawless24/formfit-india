import { ConditionalCheckFailedException, DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const ddb = new DynamoDBClient({});
const TABLE_NAME = process.env.DEDUP_TABLE_NAME || "";
const METRIC_NAMESPACE = process.env.METRIC_NAMESPACE || "FormFitIndia/Production";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "sample_loaded",
  "process_success",
  "feasibility_warning",
  "download",
  "share_link_copied",
]);

interface IngestEvent {
  v?: number;
  event?: string;
  eventId?: string;
  dailyId?: string;
  route?: string;
  mode?: string;
  presetId?: string;
  format?: string;
  feasible?: boolean;
  tsBucket?: string;
}

interface HttpEvent {
  body?: string | null;
  isBase64Encoded?: boolean;
}

function emitEmfMetric(metrics: Record<string, number>, dimensions: Record<string, string>) {
  const emf = {
    _aws: {
      Timestamp: Date.now(),
      CloudWatchMetrics: [
        {
          Namespace: METRIC_NAMESPACE,
          Dimensions: [Object.keys(dimensions)],
          Metrics: Object.keys(metrics).map((name) => ({ Name: name, Unit: "Count" })),
        },
      ],
    },
    ...dimensions,
    ...metrics,
  };
  console.log(JSON.stringify(emf));
}

function safeTag(value: unknown, fallback = "unknown", maxLen = 48): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[^a-zA-Z0-9_./-]/g, "").slice(0, maxLen);
  return cleaned || fallback;
}

export async function handler(event: HttpEvent) {
  if (!event.body) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: "empty_body" }) };
  }

  let parsed: IngestEvent;
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    if (raw.length > 2048) {
      return { statusCode: 413, body: JSON.stringify({ ok: false, error: "payload_too_large" }) };
    }
    parsed = JSON.parse(raw) as IngestEvent;
  } catch {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: "invalid_json" }) };
  }

  if (
    parsed.v !== 1 ||
    typeof parsed.event !== "string" ||
    !ALLOWED_EVENTS.has(parsed.event) ||
    typeof parsed.dailyId !== "string" ||
    parsed.dailyId.length < 8 ||
    typeof parsed.eventId !== "string" ||
    parsed.eventId.length < 8
  ) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: "invalid_schema" }) };
  }

  const eventKey = `${safeTag(parsed.dailyId, "anon", 64)}#${parsed.event}#${safeTag(
    parsed.eventId,
    "id",
    64
  )}`;
  const ttlEpochSeconds = Math.floor(Date.now() / 1000) + 48 * 3600;

  let deduplicated = false;
  if (TABLE_NAME) {
    try {
      await ddb.send(
        new PutItemCommand({
          TableName: TABLE_NAME,
          Item: {
            eventKey: { S: eventKey },
            ttl: { N: String(ttlEpochSeconds) },
            eventName: { S: parsed.event },
          },
          ConditionExpression: "attribute_not_exists(eventKey)",
        })
      );
    } catch (err) {
      if (err instanceof ConditionalCheckFailedException) {
        deduplicated = true;
      } else {
        throw err;
      }
    }
  }

  if (deduplicated) {
    emitEmfMetric(
      { EventsDeduplicated: 1 },
      { Service: "FormFitIndia", Event: parsed.event }
    );
    return { statusCode: 202, body: JSON.stringify({ ok: true, deduplicated: true }) };
  }

  const metricBatch: Record<string, number> = {
    EventsAccepted: 1,
  };
  if (parsed.event === "download") metricBatch.DownloadCount = 1;
  if (parsed.event === "process_success") metricBatch.ProcessSuccessCount = 1;
  if (parsed.event === "feasibility_warning") metricBatch.FeasibilityWarningCount = 1;

  emitEmfMetric(metricBatch, {
    Service: "FormFitIndia",
    Event: parsed.event,
    Mode: safeTag(parsed.mode, "none", 24),
  });

  return { statusCode: 202, body: JSON.stringify({ ok: true, deduplicated: false }) };
}
