// Time zone to the languages of that country, the main one first. Source: the IANA zone.tab list.
// The reader's time zone gives the country without asking any server and without an IP lookup.
const ZONES = Object.entries({
  'tr': 'Europe/Istanbul',
  'es': 'Europe/Madrid Africa/Ceuta Atlantic/Canary America/Mexico_City America/Cancun America/Merida America/Monterrey America/Matamoros America/Chihuahua America/Ciudad_Juarez America/Ojinaga America/Mazatlan America/Bahia_Banderas America/Hermosillo America/Tijuana America/Argentina/Buenos_Aires America/Buenos_Aires America/Argentina/Cordoba America/Cordoba America/Argentina/Salta America/Argentina/Jujuy America/Jujuy America/Argentina/Tucuman America/Argentina/Catamarca America/Catamarca America/Argentina/La_Rioja America/Argentina/San_Juan America/Argentina/Mendoza America/Mendoza America/Argentina/San_Luis America/Argentina/Rio_Gallegos America/Argentina/Ushuaia America/Bogota America/Santiago America/Coyhaique America/Punta_Arenas Pacific/Easter America/Lima America/Caracas America/Guayaquil Pacific/Galapagos America/Guatemala America/Havana America/La_Paz America/Santo_Domingo America/Tegucigalpa America/Asuncion America/El_Salvador America/Managua America/Costa_Rica America/Panama America/Montevideo Africa/Malabo',
  'es en': 'America/Puerto_Rico',
  'pt': 'America/Noronha America/Belem America/Fortaleza America/Recife America/Araguaina America/Maceio America/Bahia America/Sao_Paulo America/Campo_Grande America/Cuiaba America/Santarem America/Porto_Velho America/Boa_Vista America/Manaus America/Eirunepe America/Rio_Branco Europe/Lisbon Atlantic/Madeira Atlantic/Azores Africa/Luanda Africa/Maputo Atlantic/Cape_Verde Africa/Bissau Africa/Sao_Tome Asia/Dili',
  'ru': 'Europe/Kaliningrad Europe/Moscow Europe/Kirov Europe/Volgograd Europe/Astrakhan Europe/Saratov Europe/Ulyanovsk Europe/Samara Asia/Yekaterinburg Asia/Omsk Asia/Novosibirsk Asia/Barnaul Asia/Tomsk Asia/Novokuznetsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Chita Asia/Yakutsk Asia/Khandyga Asia/Vladivostok Asia/Ust-Nera Asia/Magadan Asia/Sakhalin Asia/Srednekolymsk Asia/Kamchatka Asia/Anadyr Europe/Minsk Asia/Almaty Asia/Qyzylorda Asia/Qostanay Asia/Aqtobe Asia/Aqtau Asia/Atyrau Asia/Oral Asia/Bishkek',
  'zh': 'Asia/Shanghai Asia/Urumqi',
  'tw zh en': 'Asia/Taipei Asia/Hong_Kong',
  'tw pt en': 'Asia/Macau',
  'en zh': 'Asia/Singapore',
  'ko': 'Asia/Seoul Asia/Pyongyang',
  'ja': 'Asia/Tokyo',
  'de': 'Europe/Berlin Europe/Busingen Europe/Vienna Europe/Vaduz',
  'de fr it': 'Europe/Zurich',
  'fr de pt': 'Europe/Luxembourg',
  'nl fr de': 'Europe/Brussels',
  'fr': 'Europe/Paris Europe/Monaco Indian/Reunion America/Guadeloupe America/Martinique America/Cayenne Pacific/Tahiti Pacific/Marquesas Pacific/Gambier Pacific/Noumea Indian/Mayotte America/Miquelon America/St_Barthelemy America/Marigot Pacific/Wallis Africa/Dakar Africa/Abidjan Africa/Bamako Africa/Ouagadougou Africa/Niamey Africa/Lome Africa/Porto-Novo Africa/Libreville Africa/Brazzaville Africa/Kinshasa Africa/Lubumbashi Africa/Douala Africa/Conakry Indian/Antananarivo Africa/Ndjamena Africa/Bangui Africa/Djibouti Indian/Comoro America/Port-au-Prince',
  'en fr': 'America/St_Johns America/Halifax America/Glace_Bay America/Moncton America/Goose_Bay America/Blanc-Sablon America/Toronto America/Iqaluit America/Atikokan America/Coral_Harbour America/Winnipeg America/Resolute America/Rankin_Inlet America/Regina America/Swift_Current America/Edmonton America/Cambridge_Bay America/Inuvik America/Vancouver America/Creston America/Dawson_Creek America/Fort_Nelson America/Whitehorse America/Dawson',
  'it': 'Europe/Rome Europe/San_Marino Europe/Vatican',
  'nl': 'Europe/Amsterdam America/Paramaribo America/Curacao America/Aruba America/Lower_Princes America/Kralendijk',
  'sv': 'Europe/Stockholm Europe/Mariehamn',
  'fi sv': 'Europe/Helsinki',
  'nb': 'Europe/Oslo Arctic/Longyearbyen',
  'da': 'Europe/Copenhagen America/Nuuk America/Godthab America/Danmarkshavn America/Scoresbysund America/Thule Atlantic/Faroe Atlantic/Faeroe',
  'he ar ru en': 'Asia/Jerusalem',
  'ar en': 'Asia/Dubai Asia/Qatar',
  'ar': 'Asia/Riyadh Asia/Kuwait Asia/Bahrain Asia/Muscat Asia/Amman Asia/Beirut Africa/Cairo Asia/Baghdad Asia/Damascus Asia/Aden Asia/Gaza Asia/Hebron Africa/Tripoli Africa/Khartoum',
  'ar fr': 'Africa/Casablanca Africa/Algiers Africa/Tunis Africa/Nouakchott',
});

export const languagesOf = (zone) => ZONES.find(([, zones]) => zones.split(' ').includes(zone))?.[0].split(' ') ?? [];
