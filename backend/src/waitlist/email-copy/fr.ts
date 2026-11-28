import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const fr: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} est à toi, tu es sur la liste d’attente`,
		held: (handle) =>
			`@${handle} est réservé pour toi sur la liste d’attente VICI. Personne d’autre ne peut le prendre.`,
		next: 'Nous faisons entrer les personnes de la liste d’attente par vagues. Quand ce sera ton tour, nous t’écrirons, et tu créeras ton compte avec cette adresse pour garder le pseudo.',
		hold: (months) =>
			`La réservation dure ${months} mois ; avant la fin, nous te demanderons de confirmer que tu la veux toujours.`,
		notYou:
			'Ce n’est pas toi ? Quelqu’un a peut-être tapé ton adresse par erreur : le lien ci-dessous supprime la réservation, et rien d’autre n’est conservé.'
	},
	attempt: {
		subject: 'Quelqu’un a demandé un pseudo VICI avec ton adresse',
		body: (tried, held) =>
			`Quelqu’un a demandé à réserver @${tried} sur la liste d’attente VICI avec cette adresse, qui détient déjà @${held}. Rien n’a changé : @${held} est toujours à toi. Si c’était toi, change-le depuis le navigateur avec lequel tu l’as réservé, ou supprime @${held} avec son lien et réserve à nouveau.`
	},
	removed: {
		subject: 'Tu ne fais plus partie de la liste d’attente VICI',
		body: (handle) =>
			isNullish(handle)
				? 'Ta réservation sur la liste d’attente est supprimée, avec tout ce que nous gardions pour elle.'
				: `@${handle} est libéré et ta réservation sur la liste d’attente est supprimée, avec tout ce que nous gardions pour elle.`
	},
	footer: {
		remove: 'Me retirer de la liste d’attente'
	}
};
