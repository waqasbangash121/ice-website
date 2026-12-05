# Brief: price estimator and suburb search

Two working tools already exist on the live Instant Cleaning Experts website. Both are to be carried over to the new site. Do not design new ones.

**Reference page for both:** `https://www.instantcleaningexperts.com.au/property-handover-cleaning/`

- Suburb search: the section headed "Check Whether We Service the Property's Suburb" (anchor `#ice-area`).
- Price estimator: the section headed "Estimate the Cleaning Budget Before You Book" (anchor `#ice-calculator`).

The same two tools also appear on the live quote page. The property handover page is the one to copy from.

## 1. Suburb search (block B04 in the page files)

**Where it goes.** Every page whose file has a B04 block: the twelve service pages (001 to 012), the Services hub (013), the homepage (037) and the Locations page (038). The words on screen come from each page's B04 block, not from the reference page.

**How it must behave (same as the reference page).**

1. One text box. The visitor types a suburb name or a four-digit postcode.
2. After two letters, or a postcode, show matching suggestions as "Suburb, Postcode, State". The visitor picks one.
3. The "Check My Area" button shows the result on the same page. No page reload.
4. Show the coverage qualification line from the copy under the result.
5. The result button goes to `/get-a-free-quote/` and carries the chosen suburb and postcode into the quote form.

**Data.** Use `suburb-postcode-checker.csv` in this folder (15,648 rows). It replaces the suburb list in the reference page.

| "Checker result" in the file | Show |
|---|---|
| Yes | "Result heading (covered)" and "Result text (covered)" from the copy, with [Suburb] and [Postcode] filled in. If the row has a "City page" path, add a link to that page. |
| Ask, or no match at all | "Result heading (no match)" and "Result text (no match)" from the copy. |

Never show a message saying an area is not serviced.

## 2. Price estimator (block B09 in the page files)

**Where it goes.** Only on pages whose B09 block has copy: the End-of-Lease Cleaning page (001), End-of-Lease Cleaning Prices (015) and the thirteen city end-of-lease pages (018, 021, 024, 027 to 036). Where B09 says DO NOT BUILD, leave it off. It is an end-of-lease estimator only.

**Inputs (keep the same fields and options as the reference page).**

| Input | Options |
|---|---|
| Bedrooms | Studio, 1, 2, 3, 4, 5, 6, 7+ |
| Bathrooms | 1, 2, 3, 4, 5+ |
| Kitchens | 1, 2, 3+ (1 by default) |
| Lounge or living areas | 1, 2, 3+ (1 by default) |
| Property type | Apartment / Unit, House, Townhouse, Studio, Other |
| Is the property furnished? | Yes, No, Partially furnished |
| Property condition | Mostly clean, Normal everyday use, Very dirty / built-up grime, Not sure, please assess |
| Preferred cleaning date | Optional. Today or tomorrow adds the priority fee. |
| Optional services, with a quantity | Carpet steam cleaning (rooms), accessible external windows up to 1.5 m (windows), blinds wet wipe (blinds), standard wall washing (walls), standard balcony or veranda (balconies), dishwasher cleaning, inside small or standard fridge |
| Optional services, tick only | Garage or external areas, microwave cleaning, flea treatment, high or inaccessible windows or unusual balcony, other service (with a 500-character description) |

**How it must behave (same as the reference page).**

1. The visitor gets an estimate without giving any contact details.
2. The result is a range, minimum to maximum, labelled as excluding GST.
3. One oven and carpet vacuuming are already in the standard price. Do not list them as extras.
4. More than one kitchen or living area, a furnished or partially furnished property, "Very dirty" and "Not sure" lead to a tailored-quote message, not a range.
5. Extras with no listed price are shown as "quoted separately" and left out of the range.
6. If the visitor changes any input after a result is shown, show the "Changed-selection notice" from the copy and recalculate.
7. The action button goes to `/get-a-free-quote/` and carries every selection into the quote form.

**Pricing rules.** Take the pricing rules from the estimator on the reference page as they stand. Do not write new prices or new formulas. If the result for a standard property does not match the ranges printed on the End-of-Lease Cleaning Prices page (015), stop and ask Haider which is right before launch.

**City pages.** The estimator runs the same way on all thirteen city pages, with the same pricing rules. City pages outside Sydney print no fixed prices in their text; the estimator range is the only price shown there.

**Words on screen.** Headings, helper lines, the result explanation and the button label come from each page's B09 block. Field labels and option names come from the table above.
