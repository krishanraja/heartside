# Order quality control tools

## The print-file check for the gifts on sale

`print_file_check.py` looks at one saved print file for the current mug, portrait or blanket:

```
python3 tools/qc/print_file_check.py --product mug|portrait|blanket FILE
```

- **It holds a file (exit 1)** that will not open whole, is the wrong size for the product, is not in RGB or sRGB, has see-through holes, is blank, floats on a plain sheet, or has a strip of paper or a white bar along an edge. A bare wall or sky the dog rises into passes. A flat sky that meets a straight ground line may be held, which costs one look.
- **It cannot tell** whether it is the buyer's dog, whether an ear is cropped, whether lettering got into the painting, or whether a small picture was stretched to size. It prints that list for the person who looks.
- **It does not run on real orders.** Nothing calls it between the painting and Printful, so today it is run by hand on a file someone has downloaded. Putting it before the confirm step in `../../n8n/NOTE-AND-CONFIRM.md` is an order-workflow change, so it waits for Krish to lift the pause.
- `test_print_file_check.py` runs on every pull request. It feeds the check good files and seeded bad ones, and fails if a bad one gets through.

## The retired mug's checks

The other checks in this directory were built for a retired mug and cover none of the current products. The old mug pixel-calibration notes have moved to [`../../docs/history/ORDER-QC-README-2026-10.md`](../../docs/history/ORDER-QC-README-2026-10.md). Do not assume that an earlier photo-cutout layout validates the current landscape illustrated mug. `.github/workflows/order-qc.yml` still runs twice a day, but `order_qc.py` matches only line items titled "The Morning Mug", so it checks and tags no current order. `ORDER-QC-SETUP.md` describes that retired check. [`../../NOW.md`](../../NOW.md) owns release state and [`../../docs/SCOPE.md`](../../docs/SCOPE.md) owns scope.

Before using a QC script on a real order, inspect its source, input schema and fixtures against that product's current native print layout. Record what it checks and what it cannot establish. Automated checks cannot certify dog likeness or physical print quality.
