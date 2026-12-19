import os
import io
import requests
from PIL import Image, ImageDraw

SAMPLE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample_images")
os.makedirs(SAMPLE_DIR, exist_ok=True)

# Real-world sample photos for all 10 categories + Before/After sliders
IMAGE_URLS = {
    "pothole_before.jpg": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=900&q=80",
    "pothole_after.jpg": "https://images.unsplash.com/photo-1545158535-c3f7168c28b6?auto=format&fit=crop&w=900&q=80",
    "traffic_signal.jpg": "https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=900&q=80",
    "illegal_construction.jpg": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80",
    "streetlight_before.jpg": "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80",
    "streetlight_after.jpg": "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=80",
    "garbage_before.jpg": "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=900&q=80",
    "garbage_after.jpg": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
    "water_leak.jpg": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
    "electricity.jpg": "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80",
    "sanitation.jpg": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80",
    "drainage.jpg": "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=900&q=80",
    "public_facility.jpg": "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=900&q=80",
}

FALLBACK_COLORS = {
    "pothole": (71, 85, 105),
    "traffic": (180, 83, 9),
    "illegal": (153, 27, 27),
    "streetlight": (30, 58, 138),
    "garbage": (22, 101, 52),
    "water": (3, 105, 161),
    "electricity": (202, 138, 4),
    "sanitation": (15, 118, 110),
    "drainage": (55, 65, 81),
    "public": (67, 56, 202),
}


def create_fallback_image(filename: str, path: str):
    key = filename.split("_")[0]
    color = FALLBACK_COLORS.get(key, (37, 99, 235))
    img = Image.new("RGB", (900, 560), color=color)
    draw = ImageDraw.Draw(img)
    draw.rectangle([28, 28, 872, 532], outline=(255, 255, 255), width=4)
    label = filename.replace(".jpg", "").replace("_", " ").upper()
    draw.text((60, 240), f"MANAVRUDHI SAMPLE", fill=(226, 232, 240))
    draw.text((60, 280), label, fill=(255, 255, 255))
    img.save(path, "JPEG", quality=88)


def main():
    headers = {"User-Agent": "Mozilla/5.0 (ManaVrudhi Sample Fetcher)"}
    print("Downloading sample civic issue images...")
    for filename, url in IMAGE_URLS.items():
        save_path = os.path.join(SAMPLE_DIR, filename)
        try:
            resp = requests.get(url, headers=headers, timeout=12)
            resp.raise_for_status()
            img = Image.open(io.BytesIO(resp.content)).convert("RGB")
            img.thumbnail((960, 640))
            img.save(save_path, "JPEG", quality=85)
            print(f"  [OK] Downloaded {filename}")
        except Exception as exc:
            print(f"  [Fallback] {filename} ({exc}) -> generated local sample")
            create_fallback_image(filename, save_path)

    print(f"\nDone! All {len(IMAGE_URLS)} images saved in: {SAMPLE_DIR}")


if __name__ == "__main__":
    main()