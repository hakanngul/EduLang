package main

import (
 "fmt"
 "os"
 "path/filepath"
)

func main() {
 path := os.Getenv("GO_NOTES_FILE")
 if path == "" { path = filepath.Join(".", "notes.json") }
 if err := run(os.Args[1:], os.Stdout, Store{Path: path}); err != nil {
  fmt.Fprintln(os.Stderr, "Hata:", err)
  os.Exit(1)
 }
}
