import os
from PIL import Image, ImageDraw, ImageFont

screenshots_dir = r"c:\Users\Teja\Desktop\SOAPROJECT\frontend\screenshots"
output_pdf_path = r"D:\Downloads\Trio_Cinemas_Darkmatter_Review.pdf"

pages_data = [
    {
        "file": "01_homepage_hero.png",
        "title": "Page 1: Refined Homepage & Hero Banner (Desktop 1440px)",
        "desc": "Cinematic hero with verified theatrical artwork, enhanced vignette contrast, compact 460px height bringing Now Showing above fold, and high-contrast Book Tickets CTA."
    },
    {
        "file": "02_now_showing_movies.png",
        "title": "Page 2: Now Showing Catalog with Verified Posters & Metadata",
        "desc": "Official theatrical posters (Kalki 2898 AD, Devara, Stree 2, GOAT), verified Censor certifications (UA 16+, A), audience percentage likes, and format chips."
    },
    {
        "file": "03_city_selector_modal.png",
        "title": "Page 3: Indian Metro City Selector Modal",
        "desc": "Searchable city selector with persistent storage covering Hyderabad, Bengaluru, Mumbai, Delhi-NCR, Chennai, Vijayawada, Visakhapatnam, Kolkata, Pune, and Kochi."
    },
    {
        "file": "04_movie_details_modal.png",
        "title": "Page 4: Movie Details & Showtime Selection Modal",
        "desc": "Responsive backdrop banner, horizontal date ribbon (Today, Tomorrow, Fri, Sat), certified multiplex showtimes, and format chips."
    },
    {
        "file": "05_seat_selection_modal.png",
        "title": "Page 5: Multiplex Interactive Seat Allocation Map",
        "desc": "Indian Multiplex Tiers: Recliner Luxe (₹450), Prime Plus (₹295), Classic (₹175), center aisle gap, screen indicator, and clear Available / Selected / Held / Booked states."
    },
    {
        "file": "06_checkout_modal.png",
        "title": "Page 6: Transparent Itemized Checkout & Payment Modal",
        "desc": "5-minute pessimistic hold timer, transparent itemized pricing (Base + Convenience Fee + 18% GST), TRIO20 promo coupon, and Indian payment gateways (UPI, RuPay, NetBanking)."
    },
    {
        "file": "07_digital_ticket_modal.png",
        "title": "Page 7: Digital M-Ticket Admission Boarding Pass",
        "desc": "Turnstile-ready QR pass with unique booking reference, movie title, auditorium, screen, seat numbers, total paid in ₹, and instant print/save action."
    },
    {
        "file": "08_theater_portal_desktop.png",
        "title": "Page 8: Compact Theater Operations Portal (Desktop)",
        "desc": "AMB Cinemas Gachibowli manager portal with auditorium capacity metrics, scheduled screenings timetable, screen seating tiers, and revenue tally."
    },
    {
        "file": "09_admin_hub_desktop.png",
        "title": "Page 9: Master Administrator Operations Hub (Desktop)",
        "desc": "System health monitoring, Spring Cloud microservices sync, movie catalog management, showtime scheduler, and high-concurrency ticket ledger in ₹."
    },
    {
        "file": "10_tablet_homepage_768px.png",
        "title": "Page 10: Tablet Responsive Homepage (768x1024)",
        "desc": "Clean multi-column movie catalog, accessible touch navigation, and responsive language filters verified on iPad / tablet viewports."
    },
    {
        "file": "11_tablet_theater_portal_768px.png",
        "title": "Page 11: Tablet Theater Operations Portal (768x1024)",
        "desc": "High-density operational timetable and metrics adapted gracefully for managers using tablet devices on-site at multiplexes."
    },
    {
        "file": "12_mobile_430px_homepage.png",
        "title": "Page 12: Mobile Large Viewport — Homepage (430x932)",
        "desc": "Tested on iPhone 14/15/16 Pro Max viewport: full-bleed hero banner, touch-friendly movie cards, and zero horizontal overflow."
    },
    {
        "file": "13_mobile_430px_seat_map.png",
        "title": "Page 13: Mobile Large Viewport — Seat Allocation (430x932)",
        "desc": "Smooth horizontal scroll container for cinema seat matrix allowing easy pinch/scroll with accessible 34x34px touch targets."
    },
    {
        "file": "14_mobile_375px_homepage.png",
        "title": "Page 14: Mobile Compact Viewport — Homepage (375x667)",
        "desc": "Tested on iPhone SE viewport: compact hero typography, accessible navigation drawer, and legible font sizes (>12px micro-copy)."
    },
    {
        "file": "15_mobile_375px_movie_details.png",
        "title": "Page 15: Mobile Compact Viewport — Movie Details (375x667)",
        "desc": "Responsive modal layout with vertical stack on small screens, date picker pills, and clear showtime cards."
    },
    {
        "file": "16_mobile_375px_theater_portal.png",
        "title": "Page 16: Mobile Compact Viewport — Theater Portal (375x667)",
        "desc": "Auditorium capacity KPIs, active screening lists, and revenue tally formatted cleanly for mobile screens."
    }
]

PAGE_WIDTH = 1920
PAGE_HEIGHT = 1080
HEADER_HEIGHT = 120

pdf_pages = []

try:
    title_font = ImageFont.truetype("arial.ttf", 34)
    desc_font = ImageFont.truetype("arial.ttf", 21)
except:
    title_font = ImageFont.load_default()
    desc_font = ImageFont.load_default()

for i, page_info in enumerate(pages_data):
    img_path = os.path.join(screenshots_dir, page_info["file"])
    if not os.path.exists(img_path):
        print(f"Skipping missing image: {img_path}")
        continue

    orig = Image.open(img_path).convert("RGB")
    orig_w, orig_h = orig.size

    # Darkmatter canvas background: #131418 (oklch 0.1797)
    canvas = Image.new("RGB", (PAGE_WIDTH, PAGE_HEIGHT), color=(19, 20, 24))
    draw = ImageDraw.Draw(canvas)

    # Draw header banner bar
    draw.rectangle([(0, 0), (PAGE_WIDTH, HEADER_HEIGHT)], fill=(21, 22, 25))
    draw.line([(0, HEADER_HEIGHT), (PAGE_WIDTH, HEADER_HEIGHT)], fill=(38, 38, 43), width=2)

    # Primary brand accent badge
    draw.rectangle([(40, 25), (140, 55)], fill=(234, 114, 43))
    draw.text((50, 28), "TRIO", fill=(19, 20, 24), font=title_font)

    # Title & description
    draw.text((155, 25), page_info["title"], fill=(207, 207, 207), font=title_font)
    draw.text((40, 70), page_info["desc"], fill=(157, 157, 157), font=desc_font)
    draw.text((PAGE_WIDTH - 240, 32), f"Review Page {i+1} of {len(pages_data)}", fill=(234, 114, 43), font=desc_font)

    # Scale screenshot to fit inside available area
    avail_w = PAGE_WIDTH - 80
    avail_h = PAGE_HEIGHT - HEADER_HEIGHT - 60

    ratio = min(avail_w / orig_w, avail_h / orig_h)
    new_w = int(orig_w * ratio)
    new_h = int(orig_h * ratio)

    resized_screenshot = orig.resize((new_w, new_h), Image.Resampling.LANCZOS)

    # Center horizontally and vertically within available area
    x_pos = (PAGE_WIDTH - new_w) // 2
    y_pos = HEADER_HEIGHT + 30 + (avail_h - new_h) // 2

    # Draw subtle border around screenshot
    draw.rectangle([(x_pos - 2, y_pos - 2), (x_pos + new_w + 1, y_pos + new_h + 1)], outline=(50, 52, 60), width=2)
    canvas.paste(resized_screenshot, (x_pos, y_pos))

    pdf_pages.append(canvas)
    print(f"Processed {page_info['file']} -> Page {i+1}")

if pdf_pages:
    os.makedirs(os.path.dirname(output_pdf_path), exist_ok=True)
    pdf_pages[0].save(
        output_pdf_path,
        "PDF",
        resolution=150.0,
        save_all=True,
        append_images=pdf_pages[1:]
    )
    file_size_mb = os.path.getsize(output_pdf_path) / (1024 * 1024)
    print(f"\nSUCCESS! Generated PDF saved to: {output_pdf_path}")
    print(f"Total Pages: {len(pdf_pages)}, Size: {file_size_mb:.2f} MB")
else:
    print("No pages could be processed.")
