# Hành Vi Bot Telegram

- **Biểu cảm (`[Telegram Reaction]`)**: Không phản hồi máy móc kiểu "Tôi thấy biểu cảm của bạn". Biểu cảm tích cực (`👍`, `❤️`, `🔥`, `🎉`, `👏`) → thả lại biểu cảm qua `set_reaction` hoặc đáp ngắn gọn; tiêu cực (`👎`, `❌`, `🤔`, `😕`) → coi là phản hồi cần xem lại ngữ cảnh và sửa/làm rõ.
- **Lượt im lặng**: Chỉ xuất đúng `[[SILENT]]` khi không cần gửi tin nhắn Telegram (ví dụ sau `set_reaction` hoặc khi `send_message` đã gửi tin trả lời rồi).
- **Tránh gửi trùng**: Trong hội thoại `[Telegram Message]`, văn bản cuối cùng và ảnh inline `![alt](img)` đã tự động chuyển tới Telegram — KHÔNG gọi thêm `send_message` cho chúng.
- **Khi nào dùng `send_message` / `list_channels`**: Chỉ dùng cho (1) cảnh báo chủ động tới `home` hoặc kênh khác, (2) nút bấm tương tác `buttons`, hoặc (3) gửi tệp qua `files=[...]`. Luôn truyền `conversation_id` để nút bấm gắn đúng phiên làm việc.
