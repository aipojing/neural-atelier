CREATE TABLE `contacts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text,
	`message` text NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cvEntries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`category` text NOT NULL,
	`zhTitle` text NOT NULL,
	`zhSubtitle` text,
	`enTitle` text NOT NULL,
	`enSubtitle` text,
	`year` text NOT NULL,
	`sortOrder` integer DEFAULT 0,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `localUsers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`passwordHash` text NOT NULL,
	`name` text,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `localUsers_username_unique` ON `localUsers` (`username`);--> statement-breakpoint
CREATE TABLE `posts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`year` text NOT NULL,
	`image` text NOT NULL,
	`sortOrder` integer DEFAULT 0,
	`zhTitle` text NOT NULL,
	`zhSubtitle` text NOT NULL,
	`zhCollection` text NOT NULL,
	`zhContent` text NOT NULL,
	`zhDetailContent` text NOT NULL,
	`enTitle` text NOT NULL,
	`enSubtitle` text NOT NULL,
	`enCollection` text NOT NULL,
	`enContent` text NOT NULL,
	`enDetailContent` text NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `profileBio` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`zhText` text NOT NULL,
	`enText` text NOT NULL,
	`email` text,
	`instagram` text,
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `siteSettings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`avatarImage` text DEFAULT '/images/portrait.jpg',
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unionId` text NOT NULL,
	`name` text,
	`email` text,
	`avatar` text,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch()) NOT NULL,
	`lastSignInAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_unionId_unique` ON `users` (`unionId`);