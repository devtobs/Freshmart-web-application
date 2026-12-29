pub fn valid_password(password: &str) -> bool {
    password.encode_utf16().count() >= 8
        && password.chars().any(|c| c.is_ascii_uppercase())
        && password.chars().any(|c| !c.is_ascii_alphanumeric() && !matches!(c,'\u{0009}'..='\u{000d}'|' '| '\u{a0}'|'\u{1680}'|'\u{2000}'..='\u{200a}'|'\u{2028}'|'\u{2029}'|'\u{202f}'|'\u{205f}'|'\u{3000}'|'\u{feff}'))
}
#[test]
fn signup_rules(){
 assert!(valid_password("Example!"));
 for bad in ["example!", "Example1","Short!","Example "] {assert!(!valid_password(bad));}
}
