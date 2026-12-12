package main

import (
 "encoding/json"
 "errors"
 "fmt"
 "os"
 "path/filepath"
 "strings"
)

type Note struct {
 ID int `json:"id"`
 Text string `json:"text"`
}

type Store struct { Path string }

type state struct {
 NextID int `json:"next_id"`
 Notes []Note `json:"notes"`
}

func (s Store) load() (state, error) {
 data, err := os.ReadFile(s.Path)
 if errors.Is(err, os.ErrNotExist) { return state{NextID: 1, Notes: []Note{}}, nil }
 if err != nil { return state{}, fmt.Errorf("notları oku: %w", err) }
 var current state
 if err := json.Unmarshal(data, &current); err != nil { return state{}, fmt.Errorf("notları ayrıştır: %w", err) }
 if current.NextID < 1 { return state{}, errors.New("kayıt dosyasında geçersiz next_id") }
 if current.Notes == nil { current.Notes = []Note{} }
 return current, nil
}

func (s Store) List() ([]Note, error) {
 current, err := s.load()
 if err != nil { return nil, err }
 return current.Notes, nil
}

func (s Store) Add(text string) (Note, error) {
 text = strings.TrimSpace(text)
 if text == "" { return Note{}, errors.New("not metni boş olamaz") }
 current, err := s.load()
 if err != nil { return Note{}, err }
 note := Note{ID: current.NextID, Text: text}
 current.NextID++
 current.Notes = append(current.Notes, note)
 if err := s.save(current); err != nil { return Note{}, err }
 return note, nil
}

func (s Store) Remove(id int) (bool, error) {
 current, err := s.load()
 if err != nil { return false, err }
 for i, note := range current.Notes {
  if note.ID == id {
   current.Notes = append(current.Notes[:i], current.Notes[i+1:]...)
   if err := s.save(current); err != nil { return false, err }
   return true, nil
  }
 }
 return false, nil
}

func (s Store) save(current state) error {
 data, err := json.MarshalIndent(current, "", "  ")
 if err != nil { return fmt.Errorf("notları kodla: %w", err) }
 dir := filepath.Dir(s.Path)
 if err := os.MkdirAll(dir, 0700); err != nil { return fmt.Errorf("dizin oluştur: %w", err) }
 temp, err := os.CreateTemp(dir, ".go-notes-*")
 if err != nil { return fmt.Errorf("geçici dosya aç: %w", err) }
 defer os.Remove(temp.Name())
 if err := temp.Chmod(0600); err != nil { temp.Close(); return fmt.Errorf("izin ayarla: %w", err) }
 if _, err := temp.Write(data); err != nil { temp.Close(); return fmt.Errorf("notları yaz: %w", err) }
 if err := temp.Sync(); err != nil { temp.Close(); return fmt.Errorf("dosyayı eşitle: %w", err) }
 if err := temp.Close(); err != nil { return fmt.Errorf("dosyayı kapat: %w", err) }
 if err := os.Rename(temp.Name(), s.Path); err != nil { return fmt.Errorf("notları değiştir: %w", err) }
 return nil
}
