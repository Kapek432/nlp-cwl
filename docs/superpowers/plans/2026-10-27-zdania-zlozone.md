# Plan rozszerzenia o zdania złożone

Zatwierdzony zakres opisuje `docs/superpowers/specs/2026-10-27-zdania-zlozone-design.md`. Wykonanie bezpośrednio w tej rozmowie, na bieżącej gałęzi funkcji. Zachować wcześniejsze zamiany „glosy” na „tłumaczenia” i nie zmieniać korpusu ani pliku wymagań.

- [x] Napisać testy generatora dwóch zdań: e, ma, perché, apostrof, brak części i ograniczenie czasu. Potwierdzić niepowodzenie, następnie wdrożyć `buildCompoundSentence` oraz opisy spójników w `src/domain/compound.ts`.
- [x] Napisać testy stanu dwóch niezależnych zdań, przełączania trybu, wymuszenia presente, resetu i kompletnych przykładów. Potwierdzić niepowodzenie, następnie wdrożyć `src/state/composition.ts` i dane przykładów.
- [x] Napisać testy użytkownika dla złożenia SV/SVO, zmiany spójnika, powrotu do pierwszego zdania, braku kompletności, resetu i losowania. Potwierdzić niepowodzenie, następnie dodać przełączniki trybu, aktywnego zdania i spójnika, podgląd oraz responsywne style bez dublowania kreatora.
- [x] Uruchomić cały zestaw testów i kompilację, uzupełnić przewodnik oraz źródła. Przeprowadzić końcowy przegląd kodu i zapisać wynik oraz rzeczywiste ograniczenia kontroli.

Wynik: 61/61 testów, poprawna kompilacja produkcyjna i niezależny przegląd bez potwierdzonych usterek. Testy przed implementacją wykazały brak generatora (7 niepowodzeń), stanu wypowiedzi (5) i nowego przepływu UI (2); po wdrożeniu cały zestaw przechodzi. Nowy test wizualny w przeglądarce pozostał zablokowany przez kontrolę dostępu narzędzia; ograniczenie zapisano w raporcie weryfikacji.
