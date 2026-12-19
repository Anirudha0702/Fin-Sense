ALTER TABLE `transactions` ADD `upi_id` text;--> statement-breakpoint
CREATE INDEX `transaction_upi_id_idx` ON `transactions` (`upi_id`);