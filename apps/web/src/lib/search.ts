const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const matches = (q: string, ...text: string[]) => plain(text.join(' ')).includes(plain(q.trim()))
