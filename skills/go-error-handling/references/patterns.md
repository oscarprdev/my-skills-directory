# Go Error Patterns

## Sentinel error

```go
var ErrNotFound = errors.New("skill not found")

func (r *Repo) Get(name string) (*Skill, error) {
	if _, err := os.Stat(r.path(name)); errors.Is(err, fs.ErrNotExist) {
		return nil, ErrNotFound
	}
	// ...
}
```

## Typed error

```go
type ValidationError struct {
	Field  string
	Reason string
}

func (e *ValidationError) Error() string {
	return e.Field + ": " + e.Reason
}

var vErr *ValidationError
if errors.As(err, &vErr) {
	respond(http.StatusBadRequest, vErr.Field)
}
```

## Wrapping at boundaries

```go
data, err := os.ReadFile(path)
if err != nil {
	return fmt.Errorf("read %s: %w", path, err)
}
```
