# Modèle d'e-mail SkyScent pour Supabase Auth

**Confirm signup / Confirm sign up**  
Objet : Bienvenue sur SkyScent | Confirme ton adresse e-mail

1. Dans le tableau de bord Supabase, ouvrir Authentication puis Emails / Email Templates.
2. Sélectionner la confirmation d'inscription, sauvegarder l'ancien objet et contenu, puis coller le contenu HTML de confirmation.html et l'objet ci-dessus.
3. Enregistrer et vérifier le rendu sur un compte de test autorisé avant la bêta.

Le modèle contient deux liens avec la variable Supabase `{{ .ConfirmationURL }}` ; conserver cette variable exactement. Aucun changement de redirection, d'expiration ou de paramètre d'authentification n'est nécessaire pour modifier seulement l'apparence. L'adresse e-mail d'expédition dépend de la configuration du serveur SMTP. Pas de logo distant, de pixel de suivi, de script ni de ressource externe.

L'envoi réel dépend des paramètres de confirmation et du fournisseur d'e-mail. Les projets utilisant le fournisseur par défaut peuvent être limités aux adresses de l'organisation ; ne pas désactiver la confirmation pour contourner cette restriction.

[Documentation Supabase](https://supabase.com/docs/guides/auth/auth-email-templates).
