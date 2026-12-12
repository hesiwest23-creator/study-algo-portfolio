// Configuration de Study Algo.
// - supabaseUrl / supabaseAnonKey : projet Supabase (clé publique « publishable » : la sécurité est assurée par les règles RLS).
// - editorEmail : identifiant du compte éditeur Supabase ; le « code d'accès » saisi sur le site est son mot de passe.
// - localCodeHash : empreinte du code utilisé uniquement si Supabase n'est pas configuré (mode local).
window.PORTFOLIO_CONFIG = {
  supabaseUrl: 'https://fvfpiidawrzsdrtpzmcv.supabase.co',
  supabaseAnonKey: 'sb_publishable_FV4EALGbL-niCwYu3iBIrw_CSs-hMRz',
  editorEmail: 'editeur@study-algo.app',
  localCodeHash: '',
};
