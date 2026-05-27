CREATE TABLE `eleves` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nom` text NOT NULL,
	`prenom` text NOT NULL,
	`classe` text NOT NULL,
	`dateDeNaissance` text NOT NULL,
	`email` text NOT NULL,
	`telephone` text NOT NULL,
	`creer_le` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `eleves_email_unique` ON `eleves` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `eleves_telephone_unique` ON `eleves` (`telephone`);--> statement-breakpoint
CREATE TABLE `emploi_du_temps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`matiere_id` integer,
	`jour` text NOT NULL,
	`heure_debut` text NOT NULL,
	`heure_fin` text NOT NULL,
	`classe` text NOT NULL,
	`salle` text,
	FOREIGN KEY (`matiere_id`) REFERENCES `matieres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `matieres` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nom` text NOT NULL,
	`couleur` text DEFAULT '#4f46e5' NOT NULL,
	`enseignant` text
);
--> statement-breakpoint
CREATE TABLE `notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`eleve_id` integer,
	`matiere_id` integer,
	`note` real NOT NULL,
	`coefficient` real DEFAULT 1 NOT NULL,
	`trimestre` integer NOT NULL,
	`commentaire` text,
	`created_at` text,
	FOREIGN KEY (`eleve_id`) REFERENCES `eleves`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`matiere_id`) REFERENCES `matieres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `presences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`eleve_id` integer,
	`date` text NOT NULL,
	`statut` text NOT NULL,
	`motif` text,
	FOREIGN KEY (`eleve_id`) REFERENCES `eleves`(`id`) ON UPDATE no action ON DELETE cascade
);
