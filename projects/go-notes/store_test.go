package main

import (
 "bytes"
 "os"
 "path/filepath"
 "strings"
 "testing"
)

func TestStorePersistsAndKeepsIDs(t *testing.T) {
 path := filepath.Join(t.TempDir(), "notes.json")
 s := Store{Path: path}
 first, err := s.Add("  Go öğren  ")
 if err != nil || first.ID != 1 || first.Text != "Go öğren" { t.Fatalf("ilk not: %#v, %v", first, err) }
 second, err := s.Add("Test yaz")
 if err != nil || second.ID != 2 { t.Fatalf("ikinci not: %#v, %v", second, err) }
 removed, err := s.Remove(1)
 if err != nil || !removed { t.Fatalf("silme: %v, %v", removed, err) }
 third, err := s.Add("Dosya oku")
 if err != nil || third.ID != 3 { t.Fatalf("id yeniden kullanıldı: %#v, %v", third, err) }
 removed, err = s.Remove(3)
 if err != nil || !removed { t.Fatalf("son kaydı sil: %v, %v", removed, err) }
 fourth, err := s.Add("Kimlik koru")
 if err != nil || fourth.ID != 4 { t.Fatalf("silinen id tekrar kullanıldı: %#v, %v", fourth, err) }
 notes, err := (Store{Path: path}).List()
 if err != nil || len(notes) != 2 || notes[0].ID != 2 || notes[1].ID != 4 { t.Fatalf("kalıcı kayıtlar: %#v, %v", notes, err) }
 info, err := os.Stat(path)
 if err != nil || info.Mode().Perm() != 0600 { t.Fatalf("dosya izni: %v, %v", info, err) }
}

func TestCLICommandsAndErrors(t *testing.T) {
 s := Store{Path: filepath.Join(t.TempDir(), "notes.json")}
 var out bytes.Buffer
 if err := run([]string{"ekle", "Merhaba", "Go"}, &out, s); err != nil { t.Fatal(err) }
 if !strings.Contains(out.String(), "Eklendi #1: Merhaba Go") { t.Fatal(out.String()) }
 out.Reset()
 if err := run([]string{"listele"}, &out, s); err != nil { t.Fatal(err) }
 if out.String() != "1. Merhaba Go\n" { t.Fatal(out.String()) }
 if err := run([]string{"sil", "1"}, &out, s); err != nil { t.Fatal(err) }
 if err := run([]string{"sil", "1"}, &out, s); err == nil { t.Fatal("eksik kayıt hatası bekleniyor") }
 for _, args := range [][]string{{}, {"ekle"}, {"ekle", "   "}, {"sil", "x"}, {"listele", "fazla"}, {"bilinmeyen"}} {
  if err := run(args, &out, s); err == nil { t.Fatalf("hata bekleniyor: %v", args) }
 }
}
