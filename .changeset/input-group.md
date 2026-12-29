---
"adire-ui-registry": minor
---

InputGroup replaces InputSelect. It holds an input with parts at its start or end: `InputGroupText` for text such as a currency sign or a domain, `InputGroupSelect` for a choice such as a currency or a dial code, or a Button or IconButton such as copy. `attached` joins the parts as filled boxes. Replace `<InputSelect selectOptions={…} selectLabel="Currency" … />` with `<InputGroup end={<InputGroupSelect aria-label="Currency" options={…} />} />`. Select now honors an `aria-invalid` you pass, for form libraries that set only the attribute. New `FIELD_LABEL_CLASSES` and `FIELD_HELPER_CLASSES` in `scales` give a field's label and helper text sizes, which Field, Select and InputGroup share.
