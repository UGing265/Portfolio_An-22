# Brief: project pages tell the problem, not the features

The user read `/projects` and said "Vấn đề" only lists features. A reader must learn: who has the problem, in what situation, what goes wrong today, and what the app changes. Features stay in their own section.

Files you may change: `src/content/projects.ts`, `src/components/projects/*`, `src/app/projects/**`. Another worker edits other files: do not touch them. Do not commit. Do not run `npm run build`.

## Data

In `Project`, replace `problem: string` with:

```ts
context: string;     // who, where, what they are doing
problems: string[];  // what goes wrong today
solution: string;    // what changes with the app
```

## Page order

1. Header, then the first image.
2. "Bối cảnh": `context`
3. "Vấn đề": `problems` as a list
4. "Cách giải quyết": `solution`
5. The remaining images (landscape grid, portrait row), as now.
6. "Tính năng" (was "Nó làm gì"): `does`
7. "Công nghệ" (was "Cách làm"): `howBuilt`, stack
8. "Liên kết", next project.

The long labels must fit the label column at 1024 px and wider without breaking inside a word. Widen the column or reduce the label size if needed.

## Text (use exactly this)

### recipehub
- summary: "Giúp chuỗi đồ uống giữ một công thức chuẩn, từ phòng R&D đến quầy pha."
- context: "Dự án môn học, đặt trong bối cảnh một chuỗi đồ uống. Đội R&D thử món mới liên tục, còn barista ở từng cửa hàng phải pha ra đúng một vị. Công thức đi từ người nghĩ ra món đến người đứng quầy qua file Excel, PDF và tin nhắn Zalo."
- problems:
  - "Barista không biết file nào là bản đang áp dụng, nên mỗi quầy có thể pha theo một bản khác nhau."
  - "Đổi một nguyên liệu hay đổi cỡ mẻ là phải tính lại định lượng bằng tay và sửa ở nhiều nơi, rất dễ sai."
  - "Làm tài liệu hướng dẫn tốn công: tự chụp ảnh, tự dàn trang, mỗi bản trình bày một kiểu."
  - "Quản lý không biết barista đã nắm quy trình chưa, cũng không biết ai đã sửa công thức và sửa lúc nào."
- solution: "RecipeHub đưa công thức về một nơi. Đội R&D soạn và phát hành theo phiên bản; bản đã phát hành thì không sửa được, muốn đổi phải ra bản mới. Barista chỉ thấy bản đã phát hành, tải sổ tay PDF được dàn trang sẵn và làm quiz để kiểm tra mình đã nắm quy trình. Mọi thay đổi đều được ghi lại."

### ma6-debt
- summary: "Biết tiền đi đâu, ai còn nợ mình và mình còn nợ ai."
- context: "Dành cho người hay đi ăn, đi cà phê chung với bạn bè và giữ tiền ở nhiều chỗ: tiền mặt, ngân hàng, ví điện tử. Hôm nay mình trả hộ, mai bạn trả lại, phần ai nấy nhớ."
- problems:
  - "Trả hóa đơn 500k cho hai người thì ví giảm 500k, nhưng mình chỉ tiêu 250k. Sổ chi tiêu bình thường không tách được hai con số này."
  - "Khoản nhỏ như ly cà phê dễ bị quên, còn nhắc bạn trả thì ngại vì không nhớ chắc số."
  - "Tiền nằm ở nhiều ví nên khó biết tổng cộng mình còn bao nhiêu."
- solution: "Mỗi lần ghi một khoản chi, chỉ cần chọn ai trả và phần của người kia là bao nhiêu. App tự trừ đúng ví, tự cộng hoặc trừ nợ với từng người, và cho xem tổng tiền ở mọi ví cùng một chỗ."

### vchibi
- summary: "Một nhân vật nhỏ đi dạo trên màn hình Windows trong lúc bạn làm việc."
- context: "Dành cho người ngồi trước máy tính nhiều giờ và muốn có nhân vật mình thích ở ngay trên màn hình. Đây là dự án làm vì vui, không phải để tăng năng suất."
- problems:
  - "Nhân vật đứng trên màn hình rất dễ gây vướng: che nút cần bấm hoặc làm cửa sổ đang gõ mất con trỏ."
  - "Muốn dùng nhân vật của riêng mình thì phải tự ghép từng khung hình thành chuyển động."
- solution: "Nhân vật của VChibi đi lại phía trên các cửa sổ, nhưng cú bấm chuột vẫn xuyên xuống ứng dụng bên dưới và không cướp chỗ đang gõ. Ai có ảnh PNG đều tự ghép được nhân vật ngay trong app, không cần viết code."

### queenflight
- summary: "Mở trình duyệt là thấy máy bay đang ở đâu."
- context: "Dành cho người mê máy bay và người đang đi hoặc chờ một chuyến bay, muốn xem nhanh trên trình duyệt mà không cài thêm ứng dụng."
- problems:
  - "Dữ liệu chuyến bay thô là những dòng tọa độ, độ cao, hướng bay: nhìn vào không hình dung được gì."
  - "Dữ liệu từ nguồn miễn phí có lúc thiếu tọa độ, có lúc nguồn bị lỗi, nên đưa thẳng lên bản đồ sẽ sai hoặc đứng hình."
- solution: "QueenFlight lấy dữ liệu về, bỏ những dòng thiếu tọa độ rồi mới vẽ máy bay lên bản đồ, xoay đúng hướng đang bay. Khi nguồn lỗi, hệ thống tự thử lại. Dự án còn đang làm dở."

## New MA6_Debt images

Replace all five current `ma6-debt` images with these six, in this order. Look at each one and write a true alt text.

1. `ma6-debt-app-dashboard.webp` 1200x750, "Tổng quan thu chi và nợ"
2. `ma6-debt-app-history.webp` 1200x750, "Lịch sử giao dịch"
3. `ma6-debt-app-wallets.webp` 1200x750, "Tiền ở mọi ví"
4. `ma6-debt-phone-dashboard.webp` 780x1688, "Tổng quan trên điện thoại"
5. `ma6-debt-phone-history.webp` 780x1688, "Lịch sử trên điện thoại"
6. `ma6-debt-phone-partners.webp` 780x1688, "Ai đang nợ mình"

Then delete the five old files: `ma6-debt-web.webp`, `ma6-debt-web-wallets.webp`, `ma6-debt-mobile.webp`, `ma6-debt-mobile-wallets.webp`, `ma6-debt-mobile-transaction.webp`.

## Check

- `npx tsc --noEmit` and `npm run lint` exit 0.
- Look at each detail page at 1440 and 375: no sideways scroll, no console error.
- No em dash or en dash in page text.

End with: Status: DONE | DONE_WITH_CONCERNS | BLOCKED, and a two line summary.
