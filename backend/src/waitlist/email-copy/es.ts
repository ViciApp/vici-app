import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const es: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} es tuyo, estás en la lista de espera`,
		held: (handle) =>
			`@${handle} queda reservado para ti en la lista de espera de VICI. Nadie más puede quedárselo.`,
		next: 'Damos acceso desde la lista de espera por tandas. Cuando te toque te escribimos, y creas tu cuenta con esta dirección para conservar el handle.',
		hold: (months) =>
			`La reserva dura ${months} meses; antes de que termine te pediremos que confirmes que la sigues queriendo.`,
		notYou:
			'¿No lo has reservado tú? Puede que alguien haya escrito tu dirección por error: el enlace de abajo borra la reserva, y no se guarda nada más.'
	},
	attempt: {
		subject: 'Alguien ha pedido un handle de VICI con tu dirección',
		body: (tried, held) =>
			`Alguien ha pedido reservar @${tried} en la lista de espera de VICI con esta dirección, que ya tiene @${held}. No ha cambiado nada: @${held} sigue siendo tuyo. Si has sido tú, cámbialo desde el navegador con el que lo reservaste, o borra @${held} con su enlace y vuelve a reservar.`
	},
	removed: {
		subject: 'Ya no estás en la lista de espera de VICI',
		body: (handle) =>
			isNullish(handle)
				? 'Tu reserva en la lista de espera se ha borrado, con todo lo que guardábamos para ella.'
				: `@${handle} queda libre y tu reserva en la lista de espera se ha borrado, con todo lo que guardábamos para ella.`
	},
	footer: {
		remove: 'Quitarme de la lista de espera'
	}
};
