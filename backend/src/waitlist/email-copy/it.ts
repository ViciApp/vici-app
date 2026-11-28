import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const it: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} è tuo, sei nella lista d’attesa`,
		held: (handle) =>
			`@${handle} è riservato a te nella lista d’attesa di VICI. Nessun altro può prenderlo.`,
		next: 'Facciamo entrare le persone dalla lista d’attesa a gruppi. Quando tocca a te ti scriviamo, e crei il tuo account con questo indirizzo per tenere lo handle.',
		hold: (months) =>
			`La prenotazione dura ${months} mesi; prima che scada ti chiediamo di confermare che la vuoi ancora.`,
		notYou:
			'Non l’hai riservato tu? Qualcuno potrebbe aver scritto il tuo indirizzo per errore: il link qui sotto cancella la prenotazione, e non resta nient’altro.'
	},
	attempt: {
		subject: 'Qualcuno ha chiesto uno handle VICI con il tuo indirizzo',
		body: (tried, held) =>
			`Qualcuno ha chiesto di riservare @${tried} nella lista d’attesa di VICI con questo indirizzo, che ha già @${held}. Non è cambiato nulla: @${held} resta tuo. Se sei stato tu, cambialo dal browser con cui l’hai riservato, oppure cancella @${held} con il suo link e riservane un altro.`
	},
	removed: {
		subject: 'Non sei più nella lista d’attesa di VICI',
		body: (handle) =>
			isNullish(handle)
				? 'La tua prenotazione nella lista d’attesa è stata cancellata, con tutto ciò che conservavamo per lei.'
				: `@${handle} è di nuovo libero e la tua prenotazione nella lista d’attesa è stata cancellata, con tutto ciò che conservavamo per lei.`
	},
	footer: {
		remove: 'Toglimi dalla lista d’attesa'
	}
};
