# Video Transcoding Roadmap & Architecture — Kavi Interior Designer

## 1. Overview & Current Architecture

In accordance with product guidelines, video files are managed on mobile devices without in-browser transcoding or heavy serverless compute overhead:

- **Client-Side Poster Extraction**: When staff select a video from the camera roll on mobile, an HTML5 `<video>` element loads a local object URL, seeks to $0.5\text{s}$, and snapshots the frame to an HTML5 `<canvas>`. This generates an immediate, high-quality JPEG poster frame on the client device in milliseconds with zero server cost.
- **Direct-to-Storage Upload**: Staff receive a presigned storage upload URL from `/api/storage/sign` and stream the file directly to storage (`/api/storage/upload`), tracking per-file progress.
- **File Constraints**: A hard limit of $50\text{MB}$ is enforced on the client and validated on the backend.
- **Originals Kept Secure**: Raw video files and high-resolution originals remain in secure storage and are never exposed directly to unauthenticated public requests without signed tokens.

---

## 2. Why Transcoding is Deferred from Next.js App Core

1. **Mobile Battery & Stability**: In-browser transcoding (e.g., via `ffmpeg.wasm`) on budget-to-midrange Android devices consumes excessive RAM and CPU, frequently causing browser tabs to crash or battery to drain.
2. **Serverless Limitations**: Next.js API routes on platforms like Vercel or standard serverless nodes have execution limits (10s to 60s) and memory caps (1024MB), making heavy multi-gigahertz video encoding fragile and error-prone.
3. **Decoupled Architecture**: Video encoding should always run asynchronously as an event-driven background job triggered by storage object creation.

---

## 3. Production Transcoding Integration Options

When the client chooses to enable automated multi-resolution streaming (HLS/DASH) for portfolio videos, one of the three industry-standard patterns below should be activated:

### Option A: Cloudflare Stream (Recommended for Speed & Cost)

Best suited for fast deployment, edge distribution, and minimal infrastructure maintenance.

1. **Direct Creator Upload**:
   - The `/api/storage/sign` route calls Cloudflare Stream's API:
     ```http
     POST https://api.cloudflare.com/client/v4/accounts/{account_id}/stream/direct_upload
     Authorization: Bearer {CLOUDFLARE_STREAM_TOKEN}
     ```
   - Returns a one-time upload URL directly to Cloudflare's ingest network.
2. **Automatic Multi-Bitrate Encoding**:
   - Cloudflare encodes videos into adaptive HLS/DASH streams (360p, 480p, 720p, 1080p).
3. **Webhook Notification**:
   - Cloudflare fires a webhook (`POST /api/webhooks/stream`) when processing is complete.
   - The webhook updates `project_media.stream_url` and `project_media.status = 'ready'`.

---

### Option B: AWS S3 + AWS Elemental MediaConvert (Enterprise Scalability)

Best suited if the client hosts their primary storage on AWS S3.

1. **Storage Ingest**:
   - Mobile uploads drop raw video into `s3://kavi-interiors-uploads/raw-videos/{projectId}/{filename}`.
2. **EventBridge Event Trigger**:
   - S3 `ObjectCreated` event triggers an AWS Lambda function (`initiateMediaConvertJob`).
3. **MediaConvert Job**:
   - Converts the raw video into:
     - `720p.mp4` (H.264 / AAC, 1.5 Mbps bitrate capped for mobile 4G networks)
     - Adaptive HLS playlist (`index.m3u8` with 480p and 720p variants)
     - Animated WebP preview or high-res thumbnail.
   - Outputs to `s3://kavi-interiors-cdn/public-videos/{projectId}/`.
4. **Completion Webhook**:
   - MediaConvert sends an Amazon SNS notification to `POST /api/webhooks/video-transcode`.
   - The handler updates the project media database record.

---

### Option C: Asynchronous Worker Container (Self-Hosted FFmpeg)

Best suited for private VPS or Docker environments (e.g. Hetzner, DigitalOcean) with fixed costs.

1. **Queueing**:
   - When an upload finishes, Next.js publishes a job to a Redis BullMQ queue:
     ```typescript
     await videoQueue.add("transcode", { projectId, mediaId, s3Key });
     ```
2. **Worker Process**:
   - A dedicated Node.js worker runs `fluent-ffmpeg`:
     ```bash
     ffmpeg -i input.mp4 \
       -vf "scale='min(1280,iw)':-2" \
       -c:v libx264 -crf 23 -preset fast \
       -c:a aac -b:a 128k \
       -movflags +faststart \
       output_720p.mp4
     ```
   - Flags explanation:
     - `-movflags +faststart`: Moves the `moov` atom to the beginning of the file so video playback starts immediately without waiting for the entire file to download.
     - `crf 23`: Optimal visual quality-to-size balance for interior design walkthroughs.
3. **Storage & DB Update**:
   - Worker uploads `output_720p.mp4` to public storage and updates the database.

---

## 4. Database Schema Expansion for Video Transcoding

When activating any of the options above, apply this schema migration:

```sql
ALTER TABLE project_media
  ADD COLUMN transcode_status VARCHAR(20) DEFAULT 'ready' CHECK (transcode_status IN ('pending', 'processing', 'ready', 'failed')),
  ADD COLUMN hls_manifest_url TEXT,
  ADD COLUMN video_duration_seconds INTEGER,
  ADD COLUMN transcode_error TEXT;
```

---

## 5. Mobile Video UX Best Practices

- **Always include `playsinline` and `preload="metadata"`** on all `<video>` tags to prevent iOS from forcing fullscreen mode and to prevent downloading full video data until the user taps play.
- **Display the client-extracted poster image** immediately while the video is loading or idle.
- **Mute by default (`muted`)** if autoplay is desired, with visible tap-to-unmute controls.
