PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_payees` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`display_name` text,
	`type` text DEFAULT 'person' NOT NULL,
	`upi_id` text NOT NULL,
	`phone` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_payees`("id", "name", "display_name", "type", "upi_id", "phone", "created_at", "updated_at") SELECT "id", "name", "display_name", "type", "upi_id", "phone", "created_at", "updated_at" FROM `payees`;--> statement-breakpoint
DROP TABLE `payees`;--> statement-breakpoint
ALTER TABLE `__new_payees` RENAME TO `payees`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `payee_upi_id_idx` ON `payees` (`upi_id`);