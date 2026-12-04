#!/usr/bin/env bash

# encode-landing-deck.sh: give the landing deck WebM clips a keyframe every second.
#
# Usage:
#   ./scripts/encode-landing-deck.sh [dir]   (default: src/lib/assets/landing/deck)
#
# When a deck card takes over a clip from the title cover it seeks to the
# cover's frame. Chrome resolves a seek in a WebM only from a keyframe at or
# before the target, so a clip with one keyframe for its whole length played
# only once its last byte had arrived. Each clip is re-encoded in AV1 with a
# keyframe every second, clusters of about a second and the cues ahead of the
# media, at a quality that keeps its size close to the one-keyframe encode.
# The codec string in `LANDING_DECK_CLIP_TYPE_WEBM` and the filenames stay.
# A clip that already has a keyframe every second is not re-encoded, only
# remuxed into that layout with its streams copied, so running it again gives
# the same bytes. The MP4 fallbacks need no pass: Safari plays them while
# they download, and they are encoded with `-movflags +faststart`.
#
# Needs ffmpeg with libsvtav1 (`brew install ffmpeg`).

set -euo pipefail

DIR="${1:-src/lib/assets/landing/deck}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

KEYFRAME_INTERVAL_S=1
# Chosen so the re-encoded clips land within a few percent of the
# one-keyframe files they replace.
CRF=47
PRESET=4
CLUSTER_MS=1000
CUES_SPACE_BYTES=512

# The longest stretch, in seconds, from the start to the first keyframe,
# between two keyframes, or from the last keyframe to the end of the clip.
max_keyframe_gap_s() {
	local duration
	duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")"
	ffprobe -v error -select_streams v:0 -show_entries packet=pts_time,flags -of csv=p=0 "$1" |
		awk -F, -v end="$duration" '
			$2 ~ /K/ { if ($1 - last > gap) gap = $1 - last; last = $1 }
			END { if (end - last > gap) gap = end - last; print gap }'
}

LAYOUT=(-map_metadata -1 -fflags +bitexact
	-cluster_time_limit "$CLUSTER_MS" -cues_to_front 1 -reserve_index_space "$CUES_SPACE_BYTES")

for SRC in "$DIR"/*.webm; do
	OUT="$TMP/$(basename "$SRC")"

	if awk -v gap="$(max_keyframe_gap_s "$SRC")" -v max="$KEYFRAME_INTERVAL_S" \
		'BEGIN { exit !(gap <= max + 0.05) }'; then
		ffmpeg -hide_banner -loglevel error -y -i "$SRC" -map 0:v:0 -c copy "${LAYOUT[@]}" "$OUT"
		mv "$OUT" "$SRC"
		echo "remuxed $SRC"
		continue
	fi

	FPS="$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$SRC")"
	GOP="$(awk -v r="$FPS" -v s="$KEYFRAME_INTERVAL_S" 'BEGIN { split(r, f, "/"); print int(f[1] / f[2] * s) }')"
	ffmpeg -hide_banner -loglevel error -y -i "$SRC" -map 0:v:0 -an \
		-c:v libsvtav1 -preset "$PRESET" -crf "$CRF" -g "$GOP" -pix_fmt yuv420p "${LAYOUT[@]}" "$OUT"
	mv "$OUT" "$SRC"
	echo "encoded $SRC"
done
