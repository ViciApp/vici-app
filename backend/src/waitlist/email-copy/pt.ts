import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const pt: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} é teu, estás na lista de espera`,
		held: (handle) =>
			`@${handle} está reservado para ti na lista de espera da VICI. Mais ninguém o pode ficar.`,
		next: 'Damos acesso a partir da lista de espera por grupos. Quando chegar a tua vez enviamos-te um email, e crias a tua conta com este endereço para manter o handle.',
		hold: (months) =>
			`A reserva dura ${months} meses; antes de terminar pedimos-te que confirmes que ainda a queres.`,
		notYou:
			'Não foste tu que o reservaste? Alguém pode ter escrito o teu endereço por engano: a ligação abaixo apaga a reserva, e nada mais é guardado.'
	},
	attempt: {
		subject: 'Alguém pediu um handle da VICI com o teu endereço',
		body: (tried, held) =>
			`Alguém pediu para reservar @${tried} na lista de espera da VICI com este endereço, que já tem @${held}. Nada mudou: @${held} continua a ser teu. Se foste tu, muda-o no navegador com que o reservaste, ou apaga @${held} com a sua ligação e reserva de novo.`
	},
	removed: {
		subject: 'Saíste da lista de espera da VICI',
		body: (handle) =>
			isNullish(handle)
				? 'A tua reserva na lista de espera foi apagada, com tudo o que guardávamos para ela.'
				: `@${handle} ficou livre e a tua reserva na lista de espera foi apagada, com tudo o que guardávamos para ela.`
	},
	footer: {
		remove: 'Remover-me da lista de espera'
	}
};
