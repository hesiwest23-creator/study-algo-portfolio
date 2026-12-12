// Configuration de Study Algo.
// - supabaseUrl / supabaseAnonKey : projet Supabase (clé publique « anon », la sécurité est assurée par les règles RLS).
// - editorEmail : e-mail du compte étudiant Supabase ; le « code d'accès » est son mot de passe.
// - localCodeHash : empreinte SHA-256 du code d'accès utilisé tant que Supabase n'est pas configuré (mode local).
//   Pour changer de code : python -c "import hashlib;print(hashlib.sha256(b'MON-CODE').hexdigest())"
window.PORTFOLIO_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  editorEmail: '',
  localCodeHash: 'b9f82bd73418875cf7e98835254357c600364608fd95ed116970e0bf88e580cc',
};
