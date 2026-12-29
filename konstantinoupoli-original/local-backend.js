// Τοπικό backend για την έκδοση Safari: το ίδιο client της εφαρμογής,
// με τα δεδομένα αποθηκευμένα στο κινητό (IndexedDB, αλλιώς localStorage)
// αντί για server. Κάθε κινητό κρατάει τα δικά του τσεκ/φωτογραφίες/σημειώσεις.
(function () {
  "use strict";
  var SEED = {"version": 3, "stops": [{"id": 1, "day": "fri", "sortOrder": 1, "time": "11:00", "title": "Γέφυρα + Πύργος Γαλατά", "description": "Αναχώρηση από το ξενοδοχείο 10:00. Πρώτη μέρα στην άλλη πλευρά: από το ξενοδοχείο στη Σουλταναχμέτ περνάμε τη Γέφυρα του Γαλατά από το Εμίνονου στο Κάρακοϊ, με θέα στον Βόσπορο, και ανεβαίνουμε στον γενοβέζικο Πύργο του Γαλατά (14ος αιώνας) για πανοραμική θέα σε όλη την πόλη και τον Κεράτιο.", "tip": "Εισιτήριο πύργου γύρω στα 30€. Μπορεί να έχει ουρά — αν είναι μεγάλη, βόλτα γύρω του και καφέ.", "lat": 41.0256, "lng": 28.97416, "mapsQuery": "Galata Tower Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 2, "day": "fri", "sortOrder": 2, "time": "12:30", "title": "Ιστικλάλ", "description": "Ο μεγάλος πεζόδρομος σχεδόν 2 χιλιομέτρων, από τον Γαλατά μέχρι την Ταξίμ: μαγαζιά, καφέ, ζαχαροπλαστεία, ιστορικά κτίρια και εκκλησίες. Τον διασχίζει το μικρό κόκκινο τραμ.", "tip": "Φαγητό ή γλυκό κάπου εδώ στη διαδρομή. Αν κουράστηκες, πάρε το κόκκινο τραμ για ένα κομμάτι της διαδρομής.", "lat": 41.03378, "lng": 28.97795, "mapsQuery": "Istiklal Caddesi Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 3, "day": "fri", "sortOrder": 3, "time": "14:00", "title": "Πλατεία Ταξίμ", "description": "Η πιο γνωστή και πολυσύχναστη πλατεία της πόλης, με το Μνημείο της Δημοκρατίας και το τζαμί Ταξίμ δίπλα. Σημείο συνάντησης και αφετηρία της Ιστικλάλ.", "tip": "Πολύς κόσμος και κίνηση — κράτα την τσάντα μπροστά σου. Καλό σημείο για φωτογραφία στο Μνημείο της Δημοκρατίας.", "lat": 41.03699, "lng": 28.9851, "mapsQuery": "Taksim Square Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 4, "day": "fri", "sortOrder": 4, "time": "15:00", "title": "Ντολμά Μπαχτσέ — απ' έξω", "description": "Το πολυτελές παλάτι του 19ου αιώνα δίπλα στη θάλασσα, που αντικατέστησε το Τοπ Καπί — εκεί έζησε και πέθανε ο Ατατούρκ. Το βλέπουμε απ' έξω, με την εμβληματική πύλη του. Από την Ταξίμ με τελεφερίκ (funicular) μέχρι το Καμπατάς και λίγα λεπτά περπάτημα.", "tip": "Μέσα το εισιτήριο είναι γύρω στα 45-50€ — γι' αυτό μόνο απ' έξω, αν δεν θες να διαθέσεις τα χρήματα.", "lat": 41.03912, "lng": 29.00042, "mapsQuery": "Dolmabahce Palace Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 5, "day": "fri", "sortOrder": 5, "time": "16:00", "title": "Ορτάκιοϊ", "description": "Γειτονιά δίπλα στη γέφυρα του Βοσπόρου, με το τζαμί πάνω στο νερό και γεμιστή πατάτα (kumpir). Από το Ντολμά Μπαχτσέ με λεωφορείο ή ταξί κατά μήκος της ακτής.", "tip": "Εδώ κοντά είναι η προβλήτα για το καραβάκι στον Βόσπορο που ακολουθεί.", "lat": 41.0475, "lng": 29.02566, "mapsQuery": "Ortakoy Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 6, "day": "fri", "sortOrder": 6, "time": "17:15", "title": "Καραβάκι στον Βόσπορο", "description": "Καραβάκι ανάμεσα σε Ευρώπη και Ασία, παλάτια, γέφυρες και γλάροι, την ώρα που δύει ο ήλιος. Από την προβλήτα στο Ορτάκιοϊ.", "tip": "Έλεγξε στην προβλήτα την ώρα αναχώρησης, πόσο κρατάει η βόλτα και πού σε αφήνει — ιδανικά Εμίνονου/Καράκιοϊ για το βράδυ. Ζεστά ρούχα, στον Βόσπορο φυσάει.", "lat": 41.01854, "lng": 28.97075, "mapsQuery": "Eminonu pier Bosphorus cruise Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 7, "day": "fri", "sortOrder": 7, "time": "18:45", "title": "Μπαλίκ εκμέκ στο Εμίνονου", "description": "Το σάντουιτς με ψητό ψάρι που φτιάχνουν στα καΐκια του Εμίνονου. Το καλύτερο το έχει το Tarihi Eminönü Balık Ekmek.", "tip": "Ανοιχτό μέχρι τις 22:30. Αν το καραβάκι σε αφήσει αλλού, φέρι ή τραμ για Εμίνονου.", "lat": 41.0183, "lng": 28.97126, "mapsQuery": "Tarihi Eminonu Balik Ekmek Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 8, "day": "fri", "sortOrder": 8, "time": "20:00", "title": "Βράδυ με κόσμο — Καράκιοϊ (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: η γειτονιά κάτω από τον Πύργο του Γαλατά, δίπλα στη γέφυρα. Εμπορικά στενά με μαγαζιά, καφέ και κόσμο μέχρι αργά, ιδανικά για βραδινή βόλτα και γλυκό μετά το φαγητό.", "tip": "Διάλεξε αυτό ή το Μπεσίκτας για απόψε, όχι και τα δύο. Από εδώ τραμ Τ1 ή τα πόδια πάνω από τη Γέφυρα του Γαλατά για επιστροφή στη Σουλταναχμέτ. Έλεγξε το τελευταίο τραμ.", "lat": 41.02182, "lng": 28.97334, "mapsQuery": "Karakoy Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 9, "day": "fri", "sortOrder": 9, "time": "21:00", "title": "Βράδυ με κόσμο — Μπεσίκτας (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: η αγορά (Çarşı) του Μπεσίκτας με εμπορικά στενά, ψαροταβέρνες, καφέ και πολύ νεαρό κόσμο το βράδυ. Πιο τοπική αίσθηση από την Ταξίμ.", "tip": "Διάλεξε αυτό ή το Καράκιοϊ για απόψε, όχι και τα δύο. Αν διαλέξεις Μπεσίκτας, πήγαινε κατευθείαν από Ορτάκιοϊ/καραβάκι. Επιστροφή: φέρι ή λεωφορείο για Καμπατάς και μετά τραμ Τ1, αλλιώς ταξί με εφαρμογή.", "lat": 41.04329, "lng": 29.00628, "mapsQuery": "Besiktas Carsi Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 10, "day": "sat", "sortOrder": 1, "time": "10:15", "title": "Τοπ Καπί", "description": "Αναχώρηση από το ξενοδοχείο 10:00, Τοπ Καπί 10:15. Το παλάτι των σουλτάνων για περίπου 400 χρόνια: αυλές, Θησαυροφυλάκιο, Ιερά Κειμήλια και θέα στον Βόσπορο. Πρώτο σήμερα γιατί την Πρωτοχρονιά 1/1 ήταν κλειστό. Σήμερα όλο το Σουλταναχμέτ μαζί, με τη σειρά: Τοπ Καπί, Αγία Σοφία, Μπλε Τζαμί, Κινστέρνα, Ιππόδρομος — και μετά Καπαλί Τσαρσί και fake.", "tip": "Αναχώρηση ξενοδοχείο 10:00. Εισιτήριο γύρω στα 50€, με Χαρέμι γύρω στα 70€ — κλείσε από πριν, έχει μεγάλη ζήτηση.", "lat": 41.01151, "lng": 28.98331, "mapsQuery": "Topkapi Palace Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 11, "day": "sat", "sortOrder": 2, "time": "12:00", "title": "Αγία Σοφία — εξώστης", "description": "Η μεγάλη βυζαντινή εκκλησία του Ιουστινιανού (537 μ.Χ.), τώρα τζαμί. Οι επισκέπτες μπαίνουν από ξεχωριστή είσοδο και ανεβαίνουν στον εξώστη (γυναικωνίτη) με τα ψηφιδωτά.", "tip": "Σάββατο έχει κόσμο: εισιτήριο γύρω στα 25€, κλείσε από πριν για να γλιτώσεις την ουρά. Γυναίκες: καλυμμένοι ώμοι, γόνατα και κεφάλι. Η είσοδος σταματάει στις ώρες προσευχής.", "lat": 41.0086, "lng": 28.98021, "mapsQuery": "Hagia Sophia Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 12, "day": "sat", "sortOrder": 3, "time": "13:00", "title": "Μπλε Τζαμί", "description": "Το μεγάλο τζαμί με τους 6 μιναράδες, απέναντι από την Αγία Σοφία. Μέσα έχει μπλε πλακάκια Ιζνίκ — από εκεί το όνομα.", "tip": "Είσοδος δωρεάν· σταματάει στις ώρες προσευχής, έλεγξε εκείνη την ώρα. Βγάζεις παπούτσια, γυναίκες καλύπτουν κεφάλι/ώμους/γόνατα.", "lat": 41.00536, "lng": 28.97687, "mapsQuery": "Blue Mosque Sultan Ahmed Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 13, "day": "sat", "sortOrder": 4, "time": "13:45", "title": "Βασιλική Κινστέρνα", "description": "Υπόγεια βυζαντινή δεξαμενή νερού του Ιουστινιανού (532 μ.Χ.), με εκατοντάδες μαρμάρινες κολόνες, αντανακλάσεις στο νερό και τις κεφαλές της Μέδουσας στο βάθος. Από τα πιο ατμοσφαιρικά μέρη της πόλης.", "tip": "Εισιτήριο γύρω στα 30€ — κράτηση από πριν για την ουρά.", "lat": 41.00843, "lng": 28.97787, "mapsQuery": "Basilica Cistern Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 14, "day": "sat", "sortOrder": 5, "time": "14:30", "title": "Ιππόδρομος", "description": "Η μεγάλη πλατεία του παλιού βυζαντινού ιπποδρόμου, με τους αρχαίους οβελίσκους. Περνάμε από εδώ μετά την Κινστέρνα — πάρε κι ένα κουλούρι από τους πλανόδιους και κάνε διάλειμμα για φαγητό/καφέ εδώ γύρω, πριν τα προαιρετικά και τα παζάρια. Το ξενοδοχείο είναι εδώ δίπλα, στη Σουλταναχμέτ.", "tip": "Σήμερα όλο το Σουλταναχμέτ μαζί: Τοπ Καπί, Αγία Σοφία, Μπλε Τζαμί, Κινστέρνα, Ιππόδρομος — μετά Καπαλί Τσαρσί και fake.", "lat": 41.0055, "lng": 28.9766, "mapsQuery": "Hippodrome Sultanahmet Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 15, "day": "sat", "sortOrder": 6, "time": "15:00", "title": "Μικρή Αγία Σοφία (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: μικρή, ήσυχη βυζαντινή εκκλησία κοντά στη θάλασσα, λίγα λεπτά από το Μπλε Τζαμί. Διάλεξε αυτό ή το Αρχαιολογικό, όχι και τα δύο, για να προλάβουμε Καπαλί Τσαρσί και fake.", "tip": "Είναι τζαμί: βγάζεις παπούτσια, γυναίκες καλύπτουν κεφάλι. Αξίζει για την ησυχία της, μακριά από τα πλήθη.", "lat": 41.00289, "lng": 28.97216, "mapsQuery": "Little Hagia Sophia Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 16, "day": "sat", "sortOrder": 7, "time": "15:15", "title": "Αρχαιολογικό Μουσείο (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: αρχαία αγάλματα, σαρκοφάγοι και αντικείμενα από όλη την αυτοκρατορία, δίπλα στο Τοπ Καπί. Διάλεξε αυτό ή τη Μικρή Αγία Σοφία, όχι και τα δύο, για να προλάβουμε Καπαλί Τσαρσί και fake.", "tip": "Κλείνει 18:30, τελευταία εισιτήρια 17:30.", "lat": 41.0117, "lng": 28.98135, "mapsQuery": "Istanbul Archaeological Museums", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 17, "day": "sat", "sortOrder": 8, "time": "15:45", "title": "Μεγάλο Παζάρι — Καπαλί Τσαρσί", "description": "Τεράστια σκεπαστή αγορά με 11 εισόδους και περίπου 4.000 μαγαζιά: ρούχα, τσάντες, χαλιά, κοσμήματα, αντίκες. Εδώ πάμε για βόλτα και χάζι.", "tip": "ΜΗΝ αγοράζεις εδώ μέσα — είναι ακριβά. Τα ψώνια fake γίνονται στα επόμενα 3 σημεία, έξω από το παζάρι. Κυριακή είναι κλειστό, γι' αυτό Σάββατο.", "lat": 41.01066, "lng": 28.96829, "mapsQuery": "Grand Bazaar Kapali Carsi Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 18, "day": "sat", "sortOrder": 9, "time": "16:30", "title": "Ψώνια fake 1 — Μαχμούτ Πασά", "description": "Ο κατηφορικός δρόμος κάτω από το Μεγάλο Παζάρι με τα fake ρούχα και παπούτσια. Ξεκινάμε εδώ τα ψώνια: σύνολο μιάμιση ώρα και στα 3 σημεία (16:30–18:00), στόχος 250€ για 10 διαφορετικά κομμάτια.", "tip": "Ζήτα «first quality» (την καλύτερη ποιότητα) και έλεγξε ραφές, λογότυπο και ετικέτες. Λίρες μετρητά και παζάρι στην τιμή — ξεκίνα πολύ χαμηλά. Γράψε τι πήρες στη λίστα ψώνιων.", "lat": 41.01256, "lng": 28.97046, "mapsQuery": "Mahmutpasa Yokusu Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 19, "day": "sat", "sortOrder": 10, "time": "17:00", "title": "Ψώνια fake 2 — Μερτζάν", "description": "Τα στενά της Μερτζάν, δίπλα στη Μαχμούτ Πασά, με χονδρική και fake τσάντες, ρούχα και παπούτσια. Συνέχεια των ψώνιων — σύγκρινε τιμές με το προηγούμενο σημείο πριν αγοράσεις.", "tip": "First quality μόνο, παζάρι παντού, μετρητά σε λίρες. Κράτα τον στόχο: 250€ σύνολο για 10 διαφορετικά κομμάτια και στα 3 σημεία.", "lat": 41.01354, "lng": 28.96753, "mapsQuery": "Mercan Yokusu Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 20, "day": "sat", "sortOrder": 11, "time": "17:30", "title": "Ψώνια fake 3 — Λαλελί", "description": "Η Λαλελί, δυτικά των παζαριών, με πολλά μαγαζιά ρούχων και fake. Τελευταίο σημείο ψώνιων — κλείνουμε τη μιάμιση ώρα εδώ, στις 18:00.", "tip": "Αν δεν έπιασες τον στόχο, εδώ είναι η τελευταία ευκαιρία: first quality, παζάρι, λίρες μετρητά. Όχι αγορές μέσα στο Μεγάλο Παζάρι.", "lat": 41.00965, "lng": 28.95604, "mapsQuery": "Laleli Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 21, "day": "sat", "sortOrder": 12, "time": "18:15", "title": "Παζάρι Μπαχαρικών — Αιγυπτιακό Παζάρι", "description": "Σκεπαστή αγορά στο Εμίνονου, δίπλα στη Γέφυρα του Γαλατά: μπαχαρικά, τσάγια, λουκούμια, ξηροί καρποί, γλυκά. Παράδεισος γεύσεων και αρωμάτων, μικρότερο από το Μεγάλο Παζάρι.", "tip": "Οι πωλητές δίνουν δοκιμές — εκμεταλλεύσου το. Για αγορές, τα μαγαζιά έξω από το παζάρι έχουν χαμηλότερες τιμές.", "lat": 41.01655, "lng": 28.97055, "mapsQuery": "Spice Bazaar Misir Carsisi Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 22, "day": "sat", "sortOrder": 13, "time": "Προαιρετ.", "title": "Σουλεϊμανιγιέ (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: μεγάλο τζαμί πάνω σε λόφο κοντά στα παζάρια, με θέα στον Κεράτιο. Ήσυχο και επιβλητικό — μπαίνει μετά το Παζάρι Μπαχαρικών αν έχουμε χρόνο και δυνάμεις.", "tip": "Τζαμί: παπούτσια έξω, σεμνό ντύσιμο. Αξίζει για τη θέα στον Κεράτιο από την αυλή του.", "lat": 41.01605, "lng": 28.96398, "mapsQuery": "Suleymaniye Mosque Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 23, "day": "sat", "sortOrder": 14, "time": "19:30", "title": "Γέφυρα Γαλατά βράδυ + φαγητό Σουλταναχμέτ", "description": "Χαλαρό βράδυ μετά τη γεμάτη μέρα: βόλτα μέχρι τη Γέφυρα του Γαλατά να δούμε τα φώτα, και φαγητό πίσω στη Σουλταναχμέτ. Για φαγητό: παραδοσιακό τουρκικό εστιατόριο (Şirvan Sofrası) ή ταράτσα με θέα (Seven Hills) για φωτογραφίες.", "tip": "Η Σουλταναχμέτ δεν έχει μπαρ/νυχτερινή ζωή — βράδυ για φαγητό και ξεκούραση.", "lat": 41.02039, "lng": 28.97339, "mapsQuery": "Galata Bridge Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 24, "day": "sat", "sortOrder": 15, "time": "Βράδυ", "title": "Χαμάμ (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: τουρκικό λουτρό το βράδυ — ζεστό μάρμαρο, μπάνιο και μασάζ. Τέλειο κλείσιμο της ημέρας αν αντέχουμε.", "tip": "Έλεγξε αν χρειάζεται κράτηση για 4 άτομα και μέχρι τι ώρα δέχεται.", "lat": 41.00853, "lng": 28.97158, "mapsQuery": "Cemberlitas Hamami Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 25, "day": "sat", "sortOrder": 16, "time": "21:00", "title": "Βράδυ με κόσμο — Ιστικλάλ & Ταξίμ (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: η Ιστικλάλ το βράδυ είναι άλλος κόσμος — φωτισμένα μαγαζιά, ζαχαροπλαστεία, μουσικοί του δρόμου και πλήθος μέχρι την Ταξίμ. Ο πιο εμπορικός δρόμος της πόλης, ζωντανός μέχρι αργά.", "tip": "Διάλεξε αυτό ή χαμάμ/ξεκούραση για απόψε — η μέρα στο Σουλταναχμέτ και στα παζάρια ήταν γεμάτη. Επιστροφή με μετρό Μ2 από Ταξίμ ή ταξί με εφαρμογή.", "lat": 41.03699, "lng": 28.9851, "mapsQuery": "Taksim Square Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 26, "day": "sun", "sortOrder": 1, "time": "09:15", "title": "Πατριαρχείο Φανάρι — Λειτουργία", "description": "Κυριακή αναχώρηση από το ξενοδοχείο 08:45, άφιξη Πατριαρχείο Φανάρι 09:15, πριν τη Λειτουργία που ξεκινά 09:30. Η έδρα του Οικουμενικού Πατριάρχη και η εκκλησία του Αγίου Γεωργίου.", "tip": "Αναχώρηση 08:45, Πατριαρχείο 09:15, Λειτουργία 09:30. Ντύσιμο σεμνό για την εκκλησία.", "lat": 41.02917, "lng": 28.95179, "mapsQuery": "Ecumenical Patriarchate Phanar Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 27, "day": "sun", "sortOrder": 2, "time": "Προαιρετ.", "title": "Μονή Χώρας (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: βυζαντινή εκκλησία κοντά στο Φανάρι/Μπαλάτ, με τα καλύτερα ψηφιδωτά και τοιχογραφίες της πόλης. Μόνο αν προλαβαίνουμε πριν το φέρι για Καντίκιοϊ.", "tip": "Έλεγξε ωράριο πριν πας — λειτουργεί ως τζαμί/μουσείο με συγκεκριμένες ώρες. Αξίζει όσο λίγα για τα ψηφιδωτά της.", "lat": 41.03131, "lng": 28.93943, "mapsQuery": "Kariye Mosque Chora Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 28, "day": "sun", "sortOrder": 3, "time": "12:30", "title": "Καντίκιοϊ — αγορά + Μπαχαριγιέ", "description": "Με φέρι στην ασιατική πλευρά. Παραδοσιακή αγορά του Καντίκιοϊ με ψαράδικα, τυριά, μπαχαρικά και street food, και μετά η Μπαχαριγιέ, ο εμπορικός δρόμος με μαγαζιά, καφέ και τραμ σαν την Ιστικλάλ.", "tip": "Φέρι για Καντίκιοϊ από Εμίνονου ή Κάρακοϊ. Εδώ βρίσκεις και πολλά κεμπαπτζίδικα.", "lat": 40.99158, "lng": 29.02163, "mapsQuery": "Kadikoy Market Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 29, "day": "sun", "sortOrder": 4, "time": "15:00", "title": "Ουσκουντάρ — Κουζγκουντζούκ", "description": "Με φέρι από Καντίκιοϊ στο Ουσκουντάρ. Η γειτονιά Κουζγκουντζούκ με τα πολύχρωμα ξύλινα σπίτια (Kuzguncuk Evleri) — πιο αυθεντική και λιγότερο τουριστική από το Μπαλάτ, με καφέ ευρωπαϊκού στυλ στην ασιατική πλευρά.", "tip": "Ήσυχη γειτονιά κατοίκων — φωτογραφίες με σεβασμό στα σπίτια. Αξίζει για καφέ στα πολύχρωμα στενά.", "lat": 41.03562, "lng": 29.03003, "mapsQuery": "Kuzguncuk Evleri Uskudar Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 30, "day": "sun", "sortOrder": 5, "time": "Προαιρετ.", "title": "Πύργος της Κόρης από Ουσκουντάρ (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: ο μικρός πύργος πάνω σε βραχονησίδα στον Βόσπορο, απέναντι από την ακτή του Ουσκουντάρ. Τον βλέπουμε από την παραλία ή πάμε με καραβάκι αν έχουμε χρόνο, πριν το φέρι για Φανάρι/Μπαλάτ.", "tip": "Από την ακτή η θέα είναι δωρεάν· το καραβάκι και η είσοδος χρεώνονται. Αξίζει για φωτογραφία με φόντο την παλιά πόλη.", "lat": 41.02113, "lng": 29.00413, "mapsQuery": "Maiden Tower Kiz Kulesi Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 31, "day": "sun", "sortOrder": 6, "time": "17:00", "title": "Μπαλάτ — πολύχρωμα σπίτια", "description": "Με φέρι από Ουσκουντάρ στο Φανάρι και βόλτα στο Μπαλάτ: πολύχρωμα σπίτια, πολύχρωμες σκάλες, ομπρέλες και φωτιστικά — η πιο ινσταγκραμική γειτονιά. Τελευταίο βράδυ ελεύθερο, όπου μας κάνει κέφι.", "tip": "Ανηφόρες και πλακόστρωτα — άνετα παπούτσια. Αξίζει για φωτογραφίες, αλλά είναι γειτονιά κατοίκων, όχι σκηνικό.", "lat": 41.02961, "lng": 28.94985, "mapsQuery": "Balat Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 32, "day": "sun", "sortOrder": 7, "time": "Προαιρετ.", "title": "Πιέρ Λοτί (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: λόφος με καφέ και θέα σε όλο τον Κεράτιο κόλπο, μετά το Μπαλάτ για το ηλιοβασίλεμα. Ανεβαίνεις με τελεφερίκ ή με τα πόδια μέσα από το νεκροταφείο.", "tip": "Το τελεφερίκ μπορεί να έχει ουρά· η ανάβαση με τα πόδια περνάει από νεκροταφείο. Αξίζει για τη θέα στον Κεράτιο με τσάι.", "lat": 41.05374, "lng": 28.93315, "mapsQuery": "Pierre Loti Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 33, "day": "sun", "sortOrder": 8, "time": "19:30", "title": "Βράδυ με κόσμο — Καντίκιοϊ Μπαχαριγιέ & Μόντα (προαιρετικά)", "description": "Προαιρετικά, αν έχουμε χρόνο: τελευταίο βράδυ στην ασιατική πλευρά. Η Μπαχαριγιέ με μαγαζιά και κόσμο και η Μόντα με καφέ, ζαχαροπλαστεία και βόλτα δίπλα στη θάλασσα. Η πιο ζωντανή βραδινή γειτονιά των ντόπιων.", "tip": "Φέρι από Εμίνονου ή Καράκιοϊ για Καντίκιοϊ. ΕΛΕΓΞΕ το τελευταίο φέρι επιστροφής πριν φύγεις — αλλιώς ταξί από τη γέφυρα.", "lat": 40.98391, "lng": 29.02492, "mapsQuery": "Moda Caddesi Kadikoy Istanbul", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}, {"id": 34, "day": "mon", "sortOrder": 1, "time": "07:00", "title": "Αναχώρηση για αεροδρόμιο", "description": "Φεύγουμε από το ξενοδοχείο στις 07:00, πτήση επιστροφής στις 10:30. Έλεγξε στο εισιτήριο ποιο αεροδρόμιο είναι — το IST απέχει 50 χλμ. από το κέντρο.", "tip": "Havaist λεωφορείο γύρω στα 3€ ή ιδιωτική μεταφορά. Φύγε νωρίς, η κίνηση είναι μεγάλη.", "lat": null, "lng": null, "mapsQuery": "", "notes": "", "doneByName": null, "doneByMuseId": null, "doneByOwner": false, "checks": [], "photos": [], "familyNotes": []}], "shopping": [], "budgetEur": 250, "targetPieces": 10, "checklist": [{"id": 1, "category": "Έγγραφα", "label": "Ταυτότητες νέου τύπου ή διαβατήρια όλων", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 1}, {"id": 2, "category": "Έγγραφα", "label": "Εισιτήρια πτήσης — screenshot στο κινητό", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 2}, {"id": 3, "category": "Έγγραφα", "label": "Κράτηση ξενοδοχείου — screenshot στο κινητό", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 3}, {"id": 4, "category": "Έγγραφα", "label": "Κάρτα τράπεζας + λίρες μετρητά για παζάρια", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 4}, {"id": 5, "category": "Βαλίτσα", "label": "Ζεστά ρούχα — Ιανουάριος, κρύο και αέρας στον Βόσπορο", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 5}, {"id": 6, "category": "Βαλίτσα", "label": "Άνετα παπούτσια για πολύ περπάτημα και ανηφόρες", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 6}, {"id": 7, "category": "Βαλίτσα", "label": "Εσάρπα για τα τζαμιά", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 7}, {"id": 8, "category": "Βαλίτσα", "label": "Φάρμακα που παίρνουμε", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 8}, {"id": 9, "category": "Βαλίτσα", "label": "Οδοντόβουρτσες και μικρά καλλυντικά", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 9}, {"id": 10, "category": "Βαλίτσα", "label": "Άδεια σακούλα/τσάντα για τα ψώνια fake", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 10}, {"id": 11, "category": "Τελευταία στιγμή", "label": "Φορτιστές και power bank φορτισμένο", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 11}, {"id": 12, "category": "Τελευταία στιγμή", "label": "Κατέβασμα offline χάρτη Κωνσταντινούπολης", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 12}, {"id": 13, "category": "Τελευταία στιγμή", "label": "Έλεγχος ώρας και αεροδρομίου πτήσης", "done": false, "doneByName": null, "doneByOwner": false, "sortOrder": 13}], "expenses": [], "profiles": [], "myName": null, "nextIds": {"stop": 35, "photo": 1, "note": 1, "shopping": 1, "checklist": 14, "expense": 1}};
  var LS_KEY = "konstantinoupoli-original-v1";
  var DAY_ORDER = ["fri", "sat", "sun", "mon"];
  var ME = "me";
  var loadedAt = Date.now();
  var state = null;
  var loadPromise = null;
  var origFetch = window.fetch.bind(window);

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function idb() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) return resolve(null);
      var req;
      try { req = window.indexedDB.open("konstantinoupoli-original", 1); }
      catch (e) { return resolve(null); }
      req.onupgradeneeded = function () { req.result.createObjectStore("kv"); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { resolve(null); };
    });
  }
  function idbGet(db) {
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction("kv", "readonly").objectStore("kv").get("state-v1");
        tx.onsuccess = function () { resolve(tx.result || null); };
        tx.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
  }
  function idbPut(db, value) {
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction("kv", "readwrite");
        tx.objectStore("kv").put(value, "state-v1");
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
        tx.onabort = function () { resolve(false); };
      } catch (e) { resolve(false); }
    });
  }


  function migrate(saved) {
    if (saved.version === 3) return saved;
    var out = clone(SEED);
    var old = {}; (saved.stops||[]).forEach(function(x){ old[x.id]=x; });
    out.stops.forEach(function(x){ var o=old[x.id]; if(o){ x.checks=o.checks||[]; x.photos=o.photos||[]; x.familyNotes=o.familyNotes||[]; x.notes=o.notes||""; x.doneByName=o.doneByName||null; } });
    // custom stops added by user
    (saved.stops||[]).forEach(function(o){ if(o.id>=35) out.stops.push(o); });
    out.shopping=saved.shopping||[]; out.checklist=saved.checklist||out.checklist;
    out.expenses=saved.expenses||[]; out.profiles=saved.profiles||[]; out.myName=saved.myName||null;
    out.nextIds=saved.nextIds||out.nextIds;
    state=out; persist(); return out;
  }
  function load() {
    if (state) return Promise.resolve(state);
    if (loadPromise) return loadPromise;
    loadPromise = idb().then(function (db) {
      var fromIdb = db ? idbGet(db) : Promise.resolve(null);
      return fromIdb.then(function (saved) {
        if (saved && (saved.version === 1 || saved.version === 2 || saved.version === 3) && Array.isArray(saved.stops)) { state = migrate(saved); return state; }
        try {
          var raw = window.localStorage.getItem(LS_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && (parsed.version === 1 || parsed.version === 2 || parsed.version === 3) && Array.isArray(parsed.stops)) { state = migrate(parsed); return state; }
          }
        } catch (e) { /* seed below */ }
        state = clone(SEED);
        return persist().then(function () { return state; });
      });
    });
    return loadPromise;
  }

  function persist() {
    var snapshot = clone(state);
    return idb().then(function (db) {
      if (db) return idbPut(db, snapshot);
      return false;
    }).then(function (ok) {
      if (ok) return true;
      try { window.localStorage.setItem(LS_KEY, JSON.stringify(snapshot)); return true; }
      catch (e) { return false; }
    });
  }

  function save() {
    return persist().then(function (ok) {
      if (!ok) throw new Error("Δεν αποθηκεύτηκε — μάλλον γέμισε ο χώρος στο κινητό. Δοκίμασε να διαγράψεις μερικές φωτογραφίες.");
    });
  }

  function who() {
    return { byName: state.myName || null, byMuseId: ME, byOwner: false };
  }
  function findStop(id) {
    var s = state.stops.find(function (x) { return x.id === id; });
    if (!s) throw new Error("Το σημείο δεν βρέθηκε.");
    return s;
  }
  function syncDone(stop) {
    var last = stop.checks[stop.checks.length - 1];
    if (last) {
      stop.doneByName = last.byName; stop.doneByMuseId = last.byMuseId; stop.doneByOwner = last.byOwner;
    } else {
      stop.doneByName = null; stop.doneByMuseId = null; stop.doneByOwner = false;
    }
  }
  function setMyCheck(stop, done) {
    var idx = stop.checks.findIndex(function (c) { return c.memberKey === ME; });
    if (done && idx < 0) {
      var w = who();
      stop.checks.push({ memberKey: ME, byName: w.byName, byMuseId: w.byMuseId, byOwner: false });
    } else if (!done && idx >= 0) {
      stop.checks.splice(idx, 1);
    }
    syncDone(stop);
  }
  function sortedStops() {
    return state.stops.slice().sort(function (a, b) {
      return DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day)
        || a.sortOrder - b.sortOrder || a.id - b.id;
    });
  }
  function stateOut() {
    return {
      stops: sortedStops().map(function (r) {
        return {
          id: r.id, day: r.day, sortOrder: r.sortOrder, time: r.time, title: r.title,
          description: r.description, tip: r.tip, lat: r.lat, lng: r.lng,
          mapsQuery: r.mapsQuery, done: r.checks.length > 0,
          myDone: r.checks.some(function (c) { return c.memberKey === ME; }),
          checks: clone(r.checks),
          doneByName: r.doneByName, doneByMuseId: r.doneByMuseId, doneByOwner: r.doneByOwner,
          notes: r.notes, photos: clone(r.photos), familyNotes: clone(r.familyNotes),
        };
      }),
      shopping: clone(state.shopping),
      budgetEur: state.budgetEur,
      targetPieces: state.targetPieces,
      checklist: state.checklist.slice()
        .sort(function (a, b) { return a.sortOrder - b.sortOrder || a.id - b.id; })
        .map(function (r) {
          return { id: r.id, category: r.category, label: r.label, done: r.done,
            doneByName: r.doneByName, doneByOwner: r.doneByOwner };
        }),
      expenses: clone(state.expenses),
      profiles: clone(state.profiles),
      myName: state.myName,
    };
  }

  var PHOTO_MIMES = { "image/jpeg": 1, "image/png": 1, "image/webp": 1, "image/gif": 1 };
  function photoUrl(args) {
    if (!PHOTO_MIMES[args.mimeType]) throw new Error("Η φωτογραφία πρέπει να είναι JPG, PNG, WebP ή GIF.");
    if (!args.dataBase64 || args.dataBase64.length > 8500000) {
      throw new Error("Η φωτογραφία είναι πολύ μεγάλη. Δοκίμασε μικρότερη.");
    }
    return "data:" + args.mimeType + ";base64," + args.dataBase64;
  }
  function findPhoto(photoId) {
    for (var i = 0; i < state.stops.length; i++) {
      var ph = state.stops[i].photos.find(function (p) { return p.id === photoId; });
      if (ph) return { stop: state.stops[i], photo: ph };
    }
    return null;
  }
  function str(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }
  function numOrNull(v) { return v == null || v === "" || isNaN(Number(v)) ? null : Number(v); }

  var actions = {
    getState: function () { return stateOut(); },
    seedTrip: function () { return { seeded: false, count: 0 }; },
    applyProgramUpdate: function () { return { applied: false, count: 0 }; },

    addStop: function (a) {
      var title = str(a.title, 120);
      if (!title) throw new Error("Γράψε όνομα για το σημείο.");
      var next = state.stops.filter(function (s) { return s.day === a.day; })
        .reduce(function (m, s) { return Math.max(m, s.sortOrder); }, 0) + 1;
      var stop = {
        id: state.nextIds.stop++, day: a.day, sortOrder: next, time: str(a.time, 10),
        title: title, description: str(a.description, 600), tip: str(a.tip, 300),
        lat: numOrNull(a.lat), lng: numOrNull(a.lng),
        mapsQuery: str(a.mapsQuery, 160) || title + " Istanbul",
        notes: str(a.notes, 600),
        doneByName: null, doneByMuseId: null, doneByOwner: false,
        checks: [], photos: [], familyNotes: [],
      };
      state.stops.push(stop);
      return save().then(function () { return { id: stop.id }; });
    },
    updateStop: function (a) {
      var stop = findStop(a.id);
      var title = str(a.title, 120);
      if (!title) throw new Error("Γράψε όνομα για το σημείο.");
      if (stop.day !== a.day) {
        stop.sortOrder = state.stops.filter(function (s) { return s.day === a.day; })
          .reduce(function (m, s) { return Math.max(m, s.sortOrder); }, 0) + 1;
      }
      stop.day = a.day; stop.time = str(a.time, 10); stop.title = title;
      stop.description = str(a.description, 600); stop.tip = str(a.tip, 300);
      stop.lat = numOrNull(a.lat); stop.lng = numOrNull(a.lng);
      stop.mapsQuery = str(a.mapsQuery, 160); stop.notes = str(a.notes, 600);
      setMyCheck(stop, !!a.done);
      return save().then(function () { return { ok: true }; });
    },
    deleteStop: function (a) {
      state.stops = state.stops.filter(function (s) { return s.id !== a.id; });
      return save().then(function () { return { ok: true }; });
    },
    moveStop: function (a) {
      var stop = findStop(a.id);
      var rows = state.stops.filter(function (s) { return s.day === stop.day; })
        .sort(function (x, y) { return x.sortOrder - y.sortOrder || x.id - y.id; });
      var idx = rows.findIndex(function (s) { return s.id === a.id; });
      var swap = a.direction === "up" ? idx - 1 : idx + 1;
      if (idx < 0 || swap < 0 || swap >= rows.length) return { ok: true };
      var moved = rows.splice(idx, 1)[0];
      rows.splice(swap, 0, moved);
      rows.forEach(function (s, i) { s.sortOrder = i + 1; });
      return save().then(function () { return { ok: true }; });
    },
    toggleStop: function (a) {
      setMyCheck(findStop(a.id), !!a.done);
      return save().then(function () { return { ok: true }; });
    },
    addStopPhoto: function (a) {
      var stop = findStop(a.stopId);
      var w = who();
      var photo = { id: state.nextIds.photo++, url: photoUrl(a),
        byName: w.byName, byMuseId: ME, byOwner: false };
      stop.photos.push(photo);
      return save().then(function () { return { id: photo.id }; });
    },
    replaceStopPhoto: function (a) {
      var found = findPhoto(a.photoId);
      if (!found) throw new Error("Η φωτογραφία δεν βρέθηκε.");
      found.photo.url = photoUrl(a);
      found.photo.byName = state.myName || null;
      found.photo.byMuseId = ME; found.photo.byOwner = false;
      return save().then(function () { return { ok: true }; });
    },
    deleteStopPhoto: function (a) {
      var found = findPhoto(a.photoId);
      if (found) {
        found.stop.photos = found.stop.photos.filter(function (p) { return p.id !== a.photoId; });
      }
      return save().then(function () { return { ok: true }; });
    },
    addStopNote: function (a) {
      var stop = findStop(a.stopId);
      var text = str(a.text, 500);
      if (!text) throw new Error("Γράψε σημείωση.");
      var note = { id: state.nextIds.note++, text: text,
        byName: state.myName || null, byMuseId: ME, byOwner: false, createdAt: Date.now() };
      stop.familyNotes.push(note);
      return save().then(function () { return { id: note.id }; });
    },
    deleteStopNote: function (a) {
      state.stops.forEach(function (s) {
        s.familyNotes = s.familyNotes.filter(function (n) { return n.id !== a.noteId; });
      });
      return save().then(function () { return { ok: true }; });
    },
    addShopping: function (a) {
      var name = str(a.name, 120);
      if (!name) throw new Error("Γράψε τι θες να αγοράσεις.");
      var item = { id: state.nextIds.shopping++, name: name,
        qty: Math.min(99, Math.max(1, parseInt(a.qty, 10) || 1)),
        priceEur: numOrNull(a.priceEur), bought: false, notes: str(a.notes, 300) };
      state.shopping.push(item);
      return save().then(function () { return { id: item.id }; });
    },
    updateShopping: function (a) {
      var item = state.shopping.find(function (x) { return x.id === a.id; });
      if (!item) throw new Error("Το είδος δεν βρέθηκε.");
      var name = str(a.name, 120);
      if (!name) throw new Error("Γράψε τι θες να αγοράσεις.");
      item.name = name;
      item.qty = Math.min(99, Math.max(1, parseInt(a.qty, 10) || 1));
      item.priceEur = numOrNull(a.priceEur);
      item.bought = !!a.bought;
      item.notes = str(a.notes, 300);
      return save().then(function () { return { ok: true }; });
    },
    deleteShopping: function (a) {
      state.shopping = state.shopping.filter(function (x) { return x.id !== a.id; });
      return save().then(function () { return { ok: true }; });
    },
    setBudget: function (a) {
      state.budgetEur = Math.min(100000, Math.max(0, Number(a.budgetEur) || 0));
      state.targetPieces = Math.min(999, Math.max(0, parseInt(a.targetPieces, 10) || 0));
      return save().then(function () { return { ok: true }; });
    },
    setMyName: function (a) {
      var name = str(a.name, 60);
      if (!name) throw new Error("Γράψε το όνομά σου.");
      state.myName = name;
      var profile = state.profiles.find(function (p) { return p.memberKey === ME; });
      if (profile) profile.displayName = name;
      else state.profiles.push({ memberKey: ME, displayName: name, byOwner: false });
      return save().then(function () { return { ok: true }; });
    },
    getWeather: function () {
      var cache = null;
      try { cache = JSON.parse(window.localStorage.getItem(LS_KEY + "-weather") || "null"); } catch (e) { cache = null; }
      if (cache && Date.now() - cache.asOf < 3600000) return cache;
      var url = "https://api.open-meteo.com/v1/forecast?latitude=41.0082&longitude=28.9784"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
        + "&current=temperature_2m,weather_code&timezone=Europe%2FIstanbul&forecast_days=10";
      return origFetch(url).then(function (res) {
        if (!res.ok) throw new Error("weather " + res.status);
        return res.json();
      }).then(function (j) {
        var dates = (j.daily && j.daily.time) || [];
        var out = {
          asOf: Date.now(),
          currentTemp: j.current && j.current.temperature_2m != null ? j.current.temperature_2m : null,
          currentCode: j.current && j.current.weather_code != null ? j.current.weather_code : null,
          days: dates.map(function (date, i) {
            function pick(arr) { return arr && arr[i] != null ? arr[i] : null; }
            return { date: date, code: pick(j.daily.weather_code),
              tMax: pick(j.daily.temperature_2m_max), tMin: pick(j.daily.temperature_2m_min),
              rainProb: pick(j.daily.precipitation_probability_max) };
          }),
        };
        try { window.localStorage.setItem(LS_KEY + "-weather", JSON.stringify(out)); } catch (e) { /* ignore */ }
        return out;
      }).catch(function () {
        return cache || { asOf: null, currentTemp: null, currentCode: null, days: [] };
      });
    },
    toggleChecklist: function (a) {
      var item = state.checklist.find(function (x) { return x.id === a.id; });
      if (item) {
        item.done = !!a.done;
        item.doneByName = a.done ? (state.myName || null) : null;
        item.doneByOwner = false;
      }
      return save().then(function () { return { ok: true }; });
    },
    addChecklist: function (a) {
      var label = str(a.label, 160);
      if (!label) throw new Error("Γράψε τι χρειάζεται.");
      var next = state.checklist.reduce(function (m, x) { return Math.max(m, x.sortOrder || 0); }, 0) + 1;
      var item = { id: state.nextIds.checklist++, category: str(a.category, 40) || "Βαλίτσα",
        label: label, done: false, doneByName: null, doneByOwner: false, sortOrder: next };
      state.checklist.push(item);
      return save().then(function () { return { id: item.id }; });
    },
    deleteChecklist: function (a) {
      state.checklist = state.checklist.filter(function (x) { return x.id !== a.id; });
      return save().then(function () { return { ok: true }; });
    },
    addExpense: function (a) {
      var title = str(a.title, 120);
      if (!title) throw new Error("Γράψε τι ήταν το έξοδο.");
      var expense = { id: state.nextIds.expense++, title: title,
        amountEur: Math.min(100000, Math.max(0, Number(a.amountEur) || 0)),
        byName: state.myName || null, byOwner: false, createdAt: Date.now() };
      state.expenses.push(expense);
      return save().then(function () { return { id: expense.id }; });
    },
    deleteExpense: function (a) {
      state.expenses = state.expenses.filter(function (x) { return x.id !== a.id; });
      return save().then(function () { return { ok: true }; });
    },
  };

  function jsonResponse(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { "content-type": "application/json" },
    });
  }

  window.fetch = function (input, init) {
    var url;
    try { url = new URL(typeof input === "string" ? input : input.url, window.location.href); }
    catch (e) { return origFetch(input, init); }
    if (url.origin !== window.location.origin) return origFetch(input, init);

    if (/(^|\/)_viewer(\/|$)/.test(url.pathname)) {
      return load().then(function () {
        var you = { id: ME, name: state.myName || null, role: "use", owner: false };
        return jsonResponse({ ok: true, result: {
          you: you,
          host: { id: "owner", name: "George", role: "edit", owner: true },
          present: [{ id: ME, name: you.name, role: "use", owner: false, since_ms: loadedAt }],
          cursor: "1", changes: [],
        } });
      });
    }

    if (/(^|\/)actions$/.test(url.pathname)) {
      var bodyPromise;
      if (init && typeof init.body === "string") bodyPromise = Promise.resolve(init.body);
      else if (input && typeof input.text === "function") bodyPromise = input.text();
      else bodyPromise = Promise.resolve("{}");
      return bodyPromise.then(function (raw) {
        var parsed = JSON.parse(raw || "{}");
        var fn = actions[parsed.action];
        if (!fn) throw new Error("Άγνωστη ενέργεια: " + parsed.action);
        return load().then(function () { return fn(parsed.args || {}); });
      }).then(function (data) {
        return jsonResponse({ data: data });
      }).catch(function (err) {
        return jsonResponse({ error: err && err.message ? err.message : "Κάτι δεν αποθηκεύτηκε." }, 400);
      });
    }

    return origFetch(input, init);
  };

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* offline cache is optional */ });
    });
  }
})();
