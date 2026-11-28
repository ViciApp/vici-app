import { isNullish } from '@dfinity/utils';
import type { WaitlistEmailCopy } from './en';

export const zhHans: WaitlistEmailCopy = {
	receipt: {
		subject: (handle) => `@${handle} 归你了，你已加入候补名单`,
		held: (handle) => `@${handle} 已在 VICI 候补名单上为你保留，其他人无法再使用。`,
		next: '我们会分批邀请候补名单上的用户。轮到你时我们会发邮件通知你，届时用这个邮箱创建账户即可保留该用户名。',
		hold: (months) => `保留期为 ${months} 个月；到期前我们会请你确认是否继续保留。`,
		notYou:
			'不是你本人预留的？可能有人误填了你的邮箱：点击下方链接即可删除这项预留，我们不会保留任何其他信息。'
	},
	attempt: {
		subject: '有人用你的邮箱申请了 VICI 用户名',
		body: (tried, held) =>
			`有人用这个邮箱申请在 VICI 候补名单上保留 @${tried}，但这个邮箱已经保留了 @${held}。什么都没有改变：@${held} 仍然是你的。如果是你本人，请在当初保留时使用的浏览器里修改，或者用 @${held} 的链接删除后重新保留。`
	},
	removed: {
		subject: '你已退出 VICI 候补名单',
		body: (handle) =>
			isNullish(handle)
				? '你在候补名单上的保留已删除，我们为此保存的所有信息也一并删除。'
				: `@${handle} 已释放，你在候补名单上的保留已删除，我们为此保存的所有信息也一并删除。`
	},
	footer: {
		remove: '将我从候补名单中移除'
	}
};
