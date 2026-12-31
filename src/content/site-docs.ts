/**
 * Long-form page content (CGV, confidentialité, livraison, devis) and the FAQ.
 *
 * Kept out of the UI dictionary: these are whole documents, translated side by side, rendered by
 * `DocPageView` / the FAQ page with the visitor's language.
 */
import type { Lang } from "@/lib/i18n";

export type DocSection = { heading: string; paragraphs?: string[]; bullets?: string[] };

export type DocPage = {
  kicker: string;
  title: string;
  lead: string;
  updated?: string;
  sections: DocSection[];
};

export type DocSlug = "cgv" | "confidentialite" | "livraison" | "devis";

const UPDATED_FR = "Dernière mise à jour : décembre 2026";
const UPDATED_AR = "آخر تحديث: ديسمبر 2026";

export const SITE_DOCS: Record<DocSlug, Record<Lang, DocPage>> = {
  /* ------------------------------------------------------------------ CGV -- */
  cgv: {
    fr: {
      kicker: "Conditions générales",
      title: "Conditions générales de vente.",
      lead: "Les règles applicables aux commandes passées sur la boutique en ligne SOHOFI BRICO.",
      updated: UPDATED_FR,
      sections: [
        {
          heading: "1. Objet",
          paragraphs: [
            "Les présentes conditions régissent les commandes passées sur le site de SOHOFI BRICO, quincaillerie et droguerie établie au Maroc. En validant une commande, le client accepte ces conditions sans réserve.",
            "Le site est un service de commande : il n'encaisse aucun paiement en ligne. Le magasin rappelle le client pour confirmer la disponibilité, le prix et le mode de règlement.",
          ],
        },
        {
          heading: "2. Produits et prix",
          paragraphs: [
            "Les articles, prix et niveaux de stock affichés proviennent du catalogue du magasin et sont mis à jour en direct. Les prix sont indiqués en dirhams marocains (MAD).",
            "Les articles dont le prix n'est pas encore renseigné dans le catalogue sont affichés « Prix sur demande » : ils peuvent être ajoutés à la commande comme lignes de devis, sans montant, et le magasin communique le prix lors de la confirmation.",
          ],
        },
        {
          heading: "3. Commande et confirmation",
          bullets: [
            "La commande est enregistrée avec les coordonnées saisies par le client (nom, téléphone, ville et adresse éventuelle).",
            "Le magasin contacte le client par téléphone pour confirmer la commande et le mode de règlement.",
            "Le stock n'est réservé qu'à la confirmation. Une commande restée sans réponse après plusieurs tentatives peut être annulée.",
          ],
        },
        {
          heading: "4. Retrait et livraison",
          bullets: [
            "Retrait au magasin : gratuit, pendant les horaires d'ouverture, une fois la commande confirmée et préparée.",
            "Livraison à domicile : les frais sont confirmés par le magasin selon la zone et le volume. La livraison s'entend au pied de l'immeuble ou du chantier.",
          ],
        },
        {
          heading: "5. Paiement",
          paragraphs: [
            "Aucun paiement n'est demandé en ligne. Le règlement se fait au magasin (retrait) ou à la livraison, selon le mode confirmé par téléphone. Le site n'enregistre aucune donnée bancaire.",
          ],
        },
        {
          heading: "6. Retours et échanges",
          bullets: [
            "Les articles sont vérifiés au retrait ou à la livraison, en présence du livreur ; toute anomalie doit être signalée à ce moment-là.",
            "Une réclamation (erreur de référence, produit défectueux) est recevable sous 48 h, avec le numéro de commande.",
            "Les articles utilisés, abîmés ou les teintes et produits préparés sur mesure ne sont ni repris ni échangés.",
          ],
        },
        {
          heading: "7. Compte client",
          paragraphs: [
            "La création d'un compte est facultative : la commande reste possible sans compte. Le client est responsable de la confidentialité de son mot de passe et des commandes passées depuis son compte.",
            "Le magasin peut suspendre un compte en cas d'usage abusif (fausses coordonnées, commandes répétées non honorées).",
          ],
        },
        {
          heading: "8. Données personnelles et droit applicable",
          paragraphs: [
            "Les données collectées servent uniquement au traitement des commandes et de la relation client ; voir la politique de confidentialité.",
            "Les présentes conditions sont soumises au droit marocain. En cas de litige, les tribunaux compétents de Casablanca sont seuls saisis.",
          ],
        },
      ],
    },
    ar: {
      kicker: "الشروط العامة",
      title: "الشروط العامة للبيع.",
      lead: "القواعد المطبقة على الطلبات المقدمة عبر المتجر الإلكتروني SOHOFI BRICO.",
      updated: UPDATED_AR,
      sections: [
        {
          heading: "1. الموضوع",
          paragraphs: [
            "تنظّم هذه الشروط الطلبات المقدمة على موقع SOHOFI BRICO، متجر الأدوات والمواد الكيميائية بالمغرب. بتأكيد الطلب يقبل العميل هذه الشروط دون تحفظ.",
            "الموقع خدمة للطلب فقط: لا يستوفي أي مبلغ عبر الإنترنت. يتصل المتجر بالعميل لتأكيد التوفر والسعر وطريقة الأداء.",
          ],
        },
        {
          heading: "2. المنتجات والأسعار",
          paragraphs: [
            "المنتجات والأسعار ومستويات المخزون المعروضة مصدرها كتالوج المتجر وتُحدَّث مباشرة. الأسعار بالدرهم المغربي (MAD).",
            "المنتجات التي لم يُسجَّل سعرها بعد في الكتالوج تظهر بعبارة «السعر عند الطلب»: يمكن إضافتها إلى الطلب كأسطر عرض سعر بدون مبلغ، ويبلغ المتجر بالسعر عند التأكيد.",
          ],
        },
        {
          heading: "3. الطلب والتأكيد",
          bullets: [
            "يُسجَّل الطلب بالمعلومات التي أدخلها العميل (الاسم، الهاتف، المدينة والعنوان).",
            "يتصل المتجر بالعميل هاتفياً لتأكيد الطلب وطريقة الأداء.",
            "لا يُحجز المخزون إلا عند التأكيد. الطلب الذي لا يحصل على رد بعد عدة محاولات يمكن إلغاؤه.",
          ],
        },
        {
          heading: "4. الاستلام والتوصيل",
          bullets: [
            "الاستلام من المتجر: مجاني، خلال ساعات العمل، بعد تأكيد الطلب وتحضيره.",
            "التوصيل إلى المنزل: يُحدَّد الثمن مع المتجر حسب المنطقة والحجم. يشمل التوصيل عند مدخل العمارة أو الورشة.",
          ],
        },
        {
          heading: "5. الأداء",
          paragraphs: [
            "لا يُطلب أي أداء عبر الإنترنت. يتم الأداء في المتجر (عند الاستلام) أو عند التوصيل، حسب الطريقة المؤكدة هاتفياً. لا يسجّل الموقع أي بيانات بنكية.",
          ],
        },
        {
          heading: "6. الإرجاع والاستبدال",
          bullets: [
            "تُفحص المنتجات عند الاستلام أو التوصيل بحضور عامل التوصيل؛ يجب الإبلاغ عن أي عيب في تلك اللحظة.",
            "تُقبل الشكاية (خطأ في المرجع، منتج معيب) خلال 48 ساعة، مع رقم الطلب.",
            "المنتجات المستعملة أو التالفة أو الأصباغ المحضّرة خصيصاً لا تُرجع ولا تُستبدل.",
          ],
        },
        {
          heading: "7. حساب العميل",
          paragraphs: [
            "إنشاء الحساب اختياري: يمكن الطلب دون حساب. العميل مسؤول عن سرية كلمة المرور والطلبات المقدمة من حسابه.",
            "يمكن للمتجر تعليق الحساب في حالة الاستخدام المسيء (معلومات خاطئة، طلبات متكررة غير ملتزم بها).",
          ],
        },
        {
          heading: "8. البيانات الشخصية والقانون المطبق",
          paragraphs: [
            "تُستخدم البيانات المجمّعة فقط لمعالجة الطلبات والعلاقة مع العملاء؛ انظر سياسة الخصوصية.",
            "تخضع هذه الشروط للقانون المغربي. في حالة النزاع تختص محاكم الدار البيضاء.",
          ],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ livraison -- */
  livraison: {
    fr: {
      kicker: "Livraison & retrait",
      title: "Retrait au magasin ou livraison à domicile.",
      lead: "Comment votre commande vous arrive, et comment la suivre.",
      updated: UPDATED_FR,
      sections: [
        {
          heading: "Retrait au magasin",
          bullets: [
            "Gratuit, pendant les heures d'ouverture.",
            "Votre commande est préparée dès la confirmation téléphonique.",
            "Présentez le numéro de commande (SB-XXXXXX) au comptoir.",
          ],
        },
        {
          heading: "Livraison à domicile",
          bullets: [
            "Disponible selon la zone et le volume de la commande.",
            "Les frais de livraison sont confirmés par le magasin lors de l'appel : ils ne sont pas calculés automatiquement sur le site.",
            "La livraison s'entend au pied de l'immeuble ou du chantier.",
          ],
        },
        {
          heading: "Comment commander",
          bullets: [
            "Ajoutez vos articles au panier depuis le catalogue.",
            "Au passage de la commande, indiquez vos coordonnées et choisissez le retrait ou la livraison.",
            "Aucun paiement en ligne : le magasin vous appelle pour confirmer, puis vous réglez au retrait ou à la livraison.",
          ],
        },
        {
          heading: "Suivre une commande",
          bullets: [
            "Renseignez votre numéro de commande dans la page « Suivi de commande ».",
            "Les statuts sont : en attente de confirmation, confirmée, prête au magasin, terminée, annulée.",
            "Avec un compte client, toutes vos commandes restent disponibles dans « Mon compte ».",
          ],
        },
      ],
    },
    ar: {
      kicker: "التوصيل والاستلام",
      title: "الاستلام من المتجر أو التوصيل إلى المنزل.",
      lead: "كيف يصلك طلبك، وكيف تتابعه.",
      updated: UPDATED_AR,
      sections: [
        {
          heading: "الاستلام من المتجر",
          bullets: [
            "مجاني، خلال ساعات العمل.",
            "يُحضَّر طلبك بمجرد التأكيد الهاتفي.",
            "أحضر رقم الطلب (SB-XXXXXX) إلى المنضدة.",
          ],
        },
        {
          heading: "التوصيل إلى المنزل",
          bullets: [
            "متاح حسب المنطقة وحجم الطلب.",
            "يُحدَّد ثمن التوصيل مع المتجر أثناء الاتصال: لا يُحسب تلقائياً على الموقع.",
            "يشمل التوصيل عند مدخل العمارة أو الورشة.",
          ],
        },
        {
          heading: "كيفية الطلب",
          bullets: [
            "أضف منتجاتك إلى السلة من الكتالوج.",
            "عند إتمام الطلب أدخل معلوماتك واختر الاستلام أو التوصيل.",
            "لا أداء عبر الإنترنت: يتصل بك المتجر للتأكيد، ثم تدفع عند الاستلام أو التوصيل.",
          ],
        },
        {
          heading: "متابعة الطلب",
          bullets: [
            "أدخل رقم طلبك في صفحة «متابعة الطلب».",
            "الحالات هي: في انتظار التأكيد، مؤكد، جاهز في المتجر، مكتمل، ملغى.",
            "بحساب عميل تبقى كل طلباتك متاحة في «حسابي».",
          ],
        },
      ],
    },
  },

  /* ----------------------------------------------------------- de & devis -- */
  devis: {
    fr: {
      kicker: "Devis gratuit",
      title: "Un devis pour vos quantités et vos projets.",
      lead: "Articles sans prix affiché, commandes en volume ou chantier : le magasin chiffre votre demande.",
      updated: UPDATED_FR,
      sections: [
        {
          heading: "Quand demander un devis",
          bullets: [
            "Articles affichés « Prix sur demande » (prix non encore saisi au catalogue).",
            "Commandes en volume ou pour un chantier (câble au rouleau, peinture en fût, visserie au carton…).",
            "Besoin d'un conseil sur une référence avant achat.",
          ],
        },
        {
          heading: "Comment faire",
          bullets: [
            "Ajoutez les articles concernés au panier : ils apparaissent comme lignes de devis, sans montant.",
            "Passez la commande normalement, ou écrivez-nous depuis la page Contact / WhatsApp en précisant les quantités.",
            "Le magasin vous rappelle avec le prix, la disponibilité et le délai.",
          ],
        },
        {
          heading: "Bon à savoir",
          bullets: [
            "Le devis est gratuit et sans engagement.",
            "Le site n'encaisse aucun paiement : le règlement suit le mode confirmé par le magasin.",
          ],
        },
      ],
    },
    ar: {
      kicker: "عرض سعر مجاني",
      title: "عرض سعر للكميات والمشاريع.",
      lead: "منتجات بدون سعر معروض، طلبات بكميات أو للورش: يقوّم المتجر طلبك.",
      updated: UPDATED_AR,
      sections: [
        {
          heading: "متى تطلب عرض سعر",
          bullets: [
            "المنتجات التي تظهر بعبارة «السعر عند الطلب» (السعر غير مسجّل بعد في الكتالوج).",
            "طلبات بكميات أو للورش (كابل بالبكرة، دهان بالبرميل، مسامير بالكرتون…).",
            "الحاجة إلى استشارة حول مرجع قبل الشراء.",
          ],
        },
        {
          heading: "كيف تفعل ذلك",
          bullets: [
            "أضف المنتجات المعنية إلى السلة: تظهر كأسطر عرض سعر بدون مبلغ.",
            "أتمم الطلب عادياً، أو راسلنا من صفحة «اتصل بنا» / واتساب مع ذكر الكميات.",
            "يتصل بك المتجر بالسعر والتوفر والمدة.",
          ],
        },
        {
          heading: "معلومات مفيدة",
          bullets: [
            "عرض السعر مجاني ودون التزام.",
            "الموقع لا يستوفي أي مبلغ: الأداء حسب الطريقة التي يؤكدها المتجر.",
          ],
        },
      ],
    },
  },

  /* -------------------------------------------------------- confidentialité -- */
  confidentialite: {
    fr: {
      kicker: "Confidentialité",
      title: "Politique de confidentialité.",
      lead: "Quelles données la boutique en ligne collecte, pourquoi, et comment exercer vos droits.",
      updated: UPDATED_FR,
      sections: [
        {
          heading: "1. Responsable",
          paragraphs: [
            "Le responsable du traitement est SOHOFI BRICO, quincaillerie et droguerie, Maroc. Pour toute demande relative à vos données, contactez le magasin par téléphone, WhatsApp ou depuis la page Contact.",
          ],
        },
        {
          heading: "2. Données collectées",
          bullets: [
            "Commandes : nom, téléphone, e-mail (facultatif), ville, adresse de livraison (facultative), remarques, contenu et montant de la commande.",
            "Compte client : nom, téléphone, e-mail, mot de passe (stocké uniquement sous forme hachée), ville, adresse et mode de réception préféré.",
            "Messages : nom, coordonnée de contact et message envoyé depuis la page Contact.",
            "Technique : adresse IP et données de requête, utilisées pour limiter les envois abusifs.",
          ],
        },
        {
          heading: "3. Finalités",
          bullets: [
            "Traiter, confirmer et livrer les commandes.",
            "Gérer le compte client, ses paramètres et l'historique des commandes.",
            "Répondre aux questions et aux demandes de devis.",
            "Sécuriser le service (limitation des tentatives de connexion et des envois).",
          ],
        },
        {
          heading: "4. Conservation",
          paragraphs: [
            "Les données sont enregistrées dans la base MySQL du site (base sohofibrico_website). Les commandes sont conservées pour la gestion commerciale. Les sessions de connexion expirent après 30 jours. Le panier reste sur votre appareil et n'est pas envoyé au serveur tant que vous ne passez pas commande.",
          ],
        },
        {
          heading: "5. Cookies et stockage local",
          bullets: [
            "language : mémorise la langue choisie (français / arabe).",
            "sb_session : cookie de connexion, inaccessible au JavaScript (httpOnly), supprimé à la déconnexion.",
            "sb_admin : accès réservé à l'équipe du magasin pour la liste des commandes.",
            "localStorage : thème clair / sombre, langue et panier (sohofi_cart_v1).",
            "Aucun cookie publicitaire ni traceur tiers n'est utilisé.",
          ],
        },
        {
          heading: "6. Partage et sécurité",
          paragraphs: [
            "Les données ne sont ni vendues ni louées. Seules l'équipe du magasin et les prestataires techniques (hébergement) y accèdent, pour les finalités ci-dessus. Les mots de passe sont hachés (scrypt), les sessions reposent sur un jeton aléatoire dont seule l'empreinte est conservée.",
          ],
        },
        {
          heading: "7. Vos droits",
          bullets: [
            "Accès, rectification et mise à jour : votre compte permet déjà de corriger vos informations.",
            "Suppression du compte ou des données de commande : demande possible par téléphone, WhatsApp ou e-mail.",
            "Sécurité : ne partagez jamais votre mot de passe ; signalez toute activité inhabituelle.",
          ],
        },
      ],
    },
    ar: {
      kicker: "الخصوصية",
      title: "سياسة الخصوصية.",
      lead: "ما البيانات التي يجمعها المتجر الإلكتروني، ولِماذا، وكيف تمارس حقوقك.",
      updated: UPDATED_AR,
      sections: [
        {
          heading: "1. المسؤول",
          paragraphs: [
            "المسؤول عن المعالجة هو SOHOFI BRICO، متجر الأدوات والمواد الكيميائية بالمغرب. لأي طلب يخص بياناتك، تواصل مع المتجر هاتفياً أو عبر واتساب أو من صفحة «اتصل بنا».",
          ],
        },
        {
          heading: "2. البيانات المجمّعة",
          bullets: [
            "الطلبات: الاسم، الهاتف، البريد الإلكتروني (اختياري)، المدينة، عنوان التوصيل (اختياري)، الملاحظات، محتوى الطلب ومبلغه.",
            "حساب العميل: الاسم، الهاتف، البريد الإلكتروني، كلمة المرور (محفوظة معجّمة فقط)، المدينة، العنوان وطريقة الاستلام المفضلة.",
            "الرسائل: الاسم، وسيلة التواصل والرسالة المرسلة من صفحة «اتصل بنا».",
            "الجانب التقني: عنوان IP وبيانات الطلب، تُستخدم للحد من الإرسال المسيء.",
          ],
        },
        {
          heading: "3. الأغراض",
          bullets: [
            "معالجة الطلبات وتأكيدها وتوصيلها.",
            "تدبير حساب العميل وإعداداته وسجل الطلبات.",
            "الرد على الأسئلة وطلبات عروض الأسعار.",
            "تأمين الخدمة (الحد من محاولات الدخول والإرسال).",
          ],
        },
        {
          heading: "4. الحفظ",
          paragraphs: [
            "تُحفظ البيانات في قاعدة MySQL الخاصة بالموقع (sohofibrico_website). تُحفظ الطلبات لأغراض التدبير التجاري. تنتهي جلسات الدخول بعد 30 يوماً. تبقى السلة على جهازك ولا تُرسل إلى الخادم حتى تُتمّ طلبك.",
          ],
        },
        {
          heading: "5. الكوكيز والتخزين المحلي",
          bullets: [
            "language: يحفظ اللغة المختارة (الفرنسية / العربية).",
            "sb_session: كوكي الدخول، غير متاح لجافاسكريبت (httpOnly)، يُحذف عند الخروج.",
            "sb_admin: دخول خاص بفريق المتجر لقائمة الطلبات.",
            "localStorage: الوضع الفاتح / الداكن، اللغة والسلة (sohofi_cart_v1).",
            "لا تُستخدم أي كوكيز إعلانية أو متتبعات خارجية.",
          ],
        },
        {
          heading: "6. المشاركة والأمن",
          paragraphs: [
            "لا تُباع البيانات ولا تُكرى. لا يصل إليها سوى فريق المتجر ومزودي الخدمات التقنية (الاستضافة)، للأغراض المذكورة. تُعجَّم كلمات المرور (scrypt)، وتقوم الجلسات على رمز عشوائي يُحفظ بصمته فقط.",
          ],
        },
        {
          heading: "7. حقوقك",
          bullets: [
            "الاطلاع والتعديل والتحديث: حسابك يتيح لك تصحيح معلوماتك.",
            "حذف الحساب أو بيانات الطلب: يمكن طلبه هاتفياً أو عبر واتساب أو البريد الإلكتروني.",
            "الأمن: لا تشارك كلمة مرورك؛ أبلغ عن أي نشاط غير معتاد.",
          ],
        },
      ],
    },
  },
};

export const FAQ_ITEMS: Record<Lang, { question: string; answer: string }[]> = {
  fr: [
    {
      question: "Comment passer une commande ?",
      answer:
        "Ajoutez vos articles au panier depuis le catalogue, puis remplissez vos coordonnées sur la page Commande. Aucun paiement n'est demandé en ligne : le magasin vous rappelle pour confirmer la disponibilité, le prix et le mode de règlement.",
    },
    {
      question: "Faut-il créer un compte pour commander ?",
      answer:
        "Non. La commande est possible sans compte. Un compte client pré-remplit vos coordonnées, garde l'historique de vos commandes et vous fait gagner du temps à chaque commande.",
    },
    {
      question: "Comment payer ma commande ?",
      answer:
        "Le règlement se fait au magasin pour un retrait, ou à la livraison. Le mode exact (espèces ou autre) est confirmé par téléphone. Le site n'enregistre aucune donnée bancaire.",
    },
    {
      question: "Pourquoi un article affiche « Prix sur demande » ?",
      answer:
        "Le prix de cette référence n'a pas encore été saisi dans le catalogue du magasin. Vous pouvez quand même l'ajouter au panier : elle apparaît comme ligne de devis et le magasin vous rappelle avec son prix.",
    },
    {
      question: "Comment savoir si un article est disponible ?",
      answer:
        "Chaque fiche affiche « En stock », « Stock limité » ou « Rupture ». Ces niveaux viennent directement du stock du magasin et sont mis à jour en direct. Le stock est réservé à la confirmation de la commande.",
    },
    {
      question: "Livrez-vous à domicile ?",
      answer:
        "Oui, selon la zone et le volume. Le retrait au magasin est gratuit. Pour la livraison, les frais sont confirmés par le magasin lors de l'appel de confirmation.",
    },
    {
      question: "Comment suivre ou retrouver ma commande ?",
      answer:
        "Avec le numéro de commande (SB-XXXXXX) reçu à la fin du passage de commande, via la page « Suivi de commande ». Si vous avez un compte, toutes vos commandes sont aussi listées dans « Mon compte ».",
    },
    {
      question: "Puis-je annuler ou modifier ma commande ?",
      answer:
        "Appelez le magasin le plus tôt possible. Tant que la commande n'est pas préparée, elle peut être modifiée ou annulée ; après préparation, les échanges suivent les conditions de retour.",
    },
    {
      question: "J'ai oublié mon mot de passe.",
      answer:
        "La réinitialisation se fait avec l'équipe du magasin, après vérification de votre identité (téléphone ou WhatsApp). Voir la page « Mot de passe oublié ».",
    },
    {
      question: "Les prix du site sont-ils ceux du magasin ?",
      answer:
        "Oui : le catalogue en ligne lit directement les références, prix et stocks du magasin. Un prix peut néanmoins être confirmé au moment de l'appel, notamment en cas de variation récente.",
    },
  ],
  ar: [
    {
      question: "كيف أقدّم طلباً؟",
      answer:
        "أضف منتجاتك إلى السلة من الكتالوج، ثم أدخل معلوماتك في صفحة الطلب. لا يُطلب أي أداء عبر الإنترنت: يتصل بك المتجر لتأكيد التوفر والسعر وطريقة الأداء.",
    },
    {
      question: "هل يجب إنشاء حساب للطلب؟",
      answer:
        "لا، يمكن الطلب دون حساب. الحساب يعبّئ معلوماتك مسبقاً، يحفظ سجل طلباتك ويوفّر عليك الوقت في كل طلب.",
    },
    {
      question: "كيف أؤدي ثمن الطلب؟",
      answer:
        "يتم الأداء في المتجر عند الاستلام أو عند التوصيل. تُؤكَّد الطريقة (نقداً أو غيرها) هاتفياً. لا يسجّل الموقع أي بيانات بنكية.",
    },
    {
      question: "لماذا يظهر منتج بعبارة «السعر عند الطلب»؟",
      answer:
        "سعر هذا المرجع لم يُسجَّل بعد في كتالوج المتجر. يمكنك إضافته إلى السلة: يظهر كسطر عرض سعر ويتصل بك المتجر بالسعر.",
    },
    {
      question: "كيف أعرف إن كان المنتج متوفراً؟",
      answer:
        "كل بطاقة تُظهر «متوفر»، «مخزون محدود» أو «غير متوفر». هذه المستويات تأتي مباشرة من مخزون المتجر وتُحدَّث مباشرة. يُحجز المخزون عند تأكيد الطلب.",
    },
    {
      question: "هل توصلون إلى المنزل؟",
      answer:
        "نعم، حسب المنطقة والحجم. الاستلام من المتجر مجاني. بالنسبة للتوصيل يُحدَّد الثمن مع المتجر أثناء الاتصال للتأكيد.",
    },
    {
      question: "كيف أتابع أو أجد طلبي؟",
      answer:
        "برقم الطلب (SB-XXXXXX) الذي يظهر عند إتمام الطلب، عبر صفحة «متابعة الطلب». إذا كان لديك حساب فكل طلباتك تظهر أيضاً في «حسابي».",
    },
    {
      question: "هل يمكنني إلغاء أو تعديل طلبي؟",
      answer:
        "اتصل بالمتجر في أقرب وقت. ما دام الطلب غير محضّر يمكن تعديله أو إلغاؤه؛ وبعد التحضير تخضع التبديلات لشروط الإرجاع.",
    },
    {
      question: "نسيت كلمة المرور.",
      answer:
        "إعادة التعيين تتم مع فريق المتجر بعد التحقق من هويتك (هاتفياً أو عبر واتساب). انظر صفحة «نسيت كلمة المرور».",
    },
    {
      question: "هل أسعار الموقع هي أسعار المتجر؟",
      answer:
        "نعم: الكتالوج الإلكتروني يقرأ المراجع والأسعار والمخزون من المتجر مباشرة. ومع ذلك يمكن تأكيد السعر عند الاتصال، خاصة في حالة تغيّر حديث.",
    },
  ],
};
