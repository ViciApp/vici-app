import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const de: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} gehört dir, du stehst auf der Warteliste`,
		held: (handle) =>
			`@${handle} ist auf der VICI-Warteliste für dich reserviert. Niemand sonst kann es nehmen.`,
		next: 'Wir lassen Leute von der Warteliste in Gruppen herein. Wenn du dran bist, schreiben wir dir, und du erstellst dein Konto mit dieser Adresse, um das Handle zu behalten.',
		hold: (months) =>
			`Die Reservierung gilt ${months} Monate; vor dem Ende fragen wir dich, ob du sie behalten willst.`,
		notYou:
			'Du hast das nicht reserviert? Vielleicht hat jemand deine Adresse aus Versehen eingegeben: Der Link unten löscht die Reservierung, und sonst wird nichts gespeichert.'
	},
	attempt: {
		subject: 'Jemand hat mit deiner Adresse ein VICI-Handle angefragt',
		body: (tried, held) =>
			`Jemand wollte mit dieser Adresse @${tried} auf der VICI-Warteliste reservieren, aber sie hält schon @${held}. Es hat sich nichts geändert: @${held} gehört weiter dir. Warst du es, ändere es in dem Browser, mit dem du reserviert hast, oder lösche @${held} über seinen Link und reserviere neu.`
	},
	removed: {
		subject: 'Du stehst nicht mehr auf der VICI-Warteliste',
		body: (handle) =>
			isNullish(handle)
				? 'Deine Reservierung auf der Warteliste ist gelöscht, mit allem, was wir dafür gespeichert hatten.'
				: `@${handle} ist wieder frei und deine Reservierung auf der Warteliste ist gelöscht, mit allem, was wir dafür gespeichert hatten.`
	},
	footer: {
		remove: 'Mich von der Warteliste entfernen'
	}
};
