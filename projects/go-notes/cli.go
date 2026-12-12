package main

import (
 "errors"
 "fmt"
 "io"
 "strconv"
 "strings"
)

func run(args []string, out io.Writer, store Store) error {
 if len(args) == 0 { return errors.New("kullanım: go run . ekle <metin> | listele | sil <id>") }
 switch args[0] {
 case "ekle":
  if len(args) < 2 { return errors.New("ekle için not metni gerekli") }
  note, err := store.Add(strings.Join(args[1:], " "))
  if err != nil { return err }
  _, err = fmt.Fprintf(out, "Eklendi #%d: %s\n", note.ID, note.Text)
  return err
 case "listele":
  if len(args) != 1 { return errors.New("listele ek argüman almaz") }
  notes, err := store.List()
  if err != nil { return err }
  for _, note := range notes {
   if _, err := fmt.Fprintf(out, "%d. %s\n", note.ID, note.Text); err != nil { return err }
  }
  return nil
 case "sil":
  if len(args) != 2 { return errors.New("sil için tek bir id gerekli") }
  id, err := strconv.Atoi(args[1])
  if err != nil || id <= 0 { return errors.New("id pozitif bir sayı olmalı") }
  removed, err := store.Remove(id)
  if err != nil { return err }
  if !removed { return fmt.Errorf("#%d bulunamadı", id) }
  _, err = fmt.Fprintf(out, "Silindi #%d\n", id)
  return err
 default:
  return fmt.Errorf("bilinmeyen komut: %s", args[0])
 }
}
