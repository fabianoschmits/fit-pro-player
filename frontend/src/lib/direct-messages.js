import { serviceError } from './app-errors.js'
export function createMessageRepository(client) {
  const rpc = async (name, args = {}) => {
    if (!client?.rpc) throw new Error('Mensagens indisponíveis. Tente novamente.')
    const { data, error, status } = await client.rpc(name, args)
    if (error) throw serviceError(error, status)
    return data
  }
  return {
    block: peer => rpc('community_block_user', { p_peer: peer }),
    unblock: peer => rpc('community_unblock_user', { p_peer: peer }),
    hasBlock: peer => rpc('community_has_block', { p_peer: peer }),
    blocks: async () => {
      const rows=await rpc('community_list_blocks')
      if(!rows?.length)return []
      const {data,error}=await client.from('profiles').select('id,display_name,avatar_ref').in('id',rows.map(row=>row.blocked_id))
      const profiles=new Map((error?[]:data||[]).map(profile=>[profile.id,profile]))
      return rows.map(row=>({...row,...profiles.get(row.blocked_id)}))
    },
    inbox: (offset = 0, query = '') => rpc('community_message_inbox', { p_offset: offset, p_query: query }),
    history: (peer, before = null) => rpc('community_message_history', { p_peer: peer, p_before: before }),
    unread: () => rpc('community_message_unread_count'),
    read: (peer, through) => rpc('community_read_messages', { p_peer: peer, p_through: through }),
    markUnread: peer => rpc('community_mark_conversation_unread', { p_peer: peer }),
    hideConversation: peer => rpc('community_hide_conversation', { p_peer: peer }),
    deleteMessage: messageId => rpc('community_delete_message', { p_message_id: messageId }),
    async editMessage(messageId, body) {
      const trimmed = body.trim()
      if (!trimmed || trimmed.length > 3000) throw new Error('A mensagem deve ter entre 1 e 3000 caracteres.')
      return rpc('community_update_message', { p_message_id: messageId, p_body: trimmed })
    },
    async send(peer, body, nonce) {
      const trimmed = body.trim()
      if (!trimmed || trimmed.length > 3000) throw new Error('A mensagem deve ter entre 1 e 3000 caracteres.')
      return rpc('community_send_message', { p_peer: peer, p_body: trimmed, p_nonce: nonce })
    },
  }
}

export function mergeMessages(previous, incoming) {
  const rows = new Map(previous.map(row => [row.id, row]))
  incoming.forEach(row => rows.set(row.id, row))
  return [...rows.values()].sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : BigInt(a.id) > BigInt(b.id) ? 1 : 0)
}
