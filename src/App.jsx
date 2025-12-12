import {useEffect, useState} from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import axios from "axios";
//דבר ראשון - לעשות אימפורט לאקסיוז (הספריה שלנו)

function App() {
    const [users, setUsers] = useState([])
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [buttonDisabled, setButtonDisabled] = useState(false); // כדי שלא יהיה אפשר ללחוץ על כפתור הוספת יוזר - נגדיר במהשמך שזה יהיה לא לחיץ כאשר השם פרטי או משפחה ריק או כשהגדרנו טרו ארחי שלחצנו להוסיף
    const [errorCode, setErrorCode] = useState(null);


    //פונקציה ששולחת את הבקשה מיד כשעולה הקומפוננטה
    const getAllUsers = () => {
        axios.get("http://localhost:8989/all")//בקשת API שמביאה את כל היוזרים
            .then((response) => {
                setUsers(response.data.userList)//יוזרליסט זה בעצם השם של המערך שקראתי לו, אפשר לראות את זה בבקשה עצמה
            })
        // תזכורת: ככה שלחנו בקשה לקבל את כל היוזרים והחזיר לנו בהתאם לסטנדרטיזציה
        //  @RequestMapping("/all")//בבקשה מחזירה איזשהו ג'ייסון
        //     public BasicResponse getAllUsers () {
        //         return new AllUsersResponse( // מחלקה שירשה מבייסיק רספונס
        //                 true, // האם הצליח
        //                 null, // קוד שגיאה
        //                 this.AllUsers()); // כל היוזרים באול יוזרס ריספונס
        //     }
    }

    useEffect(() => {//מזמנים את הפונקציה מיד כשעולה הקומפוננטה
        getAllUsers();
    }, []);

    const errorCodeMessage = () => {
        // לפי מה שחזר בעת הבקשה לשרת אם היא לא הצליחה: setErrorCode(response.data.errorCode) (למטה)
        if (errorCode == 3000) {//בג'אווה סקריפט אין משמעות לטיפוסי נתונים, אז זה לא משנה אם זה 2 שווה או 3 שווה
            return "First name is required";
        } else if (errorCode == 3001) {
            return "Last name is required";
        }
        return "";
    }

    return (
        <>
            {
                errorCode != null &&//ואז אם הוא באמת לא יהיה נאל אנחנו נראה הודעה
                // ברגע שלא נאל זה אומר שקרתה שגיאה כי עשינו לסטייט השגיאה סט (למטה) בעת הבקשה ששלחנו מהשרת אחרי לחיצת הכפתור.
                <>
                    Something went wrong
                    <div>
                        {errorCodeMessage() // יקרא למתודה שתציג מה קוד השגיאה והסבר - לפי מה שחוזר 3000 או 3001 (אחרי שעשינו בבקשה לשרת את זה, אם לא היה success׳: setErrorCode(response.data.errorCode) )
                        }
                    </div>
                </>
            }

            <div>
                <div>
                    {/*יצרנו סטייטים עבור שם פרטי ושם משפחה*/}
                    <input placeholder={"Enter first name"} value={firstName} onChange={(event) => {
                        setFirstName(event.target.value)
                    }}/>
                    <input placeholder={"Enter last name"} value={lastName} onChange={(event) => {
                        setLastName(event.target.value)
                    }}/>

                    <button
                        disabled={firstName.length == 0 || lastName.length == 0 || buttonDisabled}
                        onClick={() => {
                            setButtonDisabled(true);//הופך את הפונקציה להיות טרו (שלא נוכל ללחוץ בטעות כמה פעמים ולהוסיף את אותו היוזר שוב..)
                            // גם נראה שזה יהיה נחוץ לדאטה בייס כדי שלא יהיו רשומות כפולות.
                            //ואנחנו פונים לשרת רק(!) כאשר לוחצים על הכפתור! (בתוך און קליק)
                            axios.get("http://localhost:8989/create-user?first=" + firstName + "" +
                                "&last=" + lastName + "&phone=1234567")//שמות ניקח מהסטייטים, לשים לב שבURL שלנו אנחנו כותבים את השדות בדיוק כמו שכתוב בשרת
                                .then((response) => { // מה שיעשה אחרי שקיבלנו את התגובה מהשרת:
                                    setButtonDisabled(false)//נהפוך אותו שוב לפולס כדי שיהיה ניתן להוסיף אחרכך מישהו חדש כבר אחרי ההוספה האחרונה
                                    if (response.data.success) {//אם התווסף בהצלחה
                                        getAllUsers(); // נקרא למתודה שמחזירה לי את כל היוזרים בג׳ייסון
                                        setFirstName("");//משנה חזרה בסטייט לריקים במידה ויוזר ירצה להקליד משהו אחר והוא לא יראה את המשתנה הקודם שהקליד (אמור הוספת מישהו חדש אחרכך - לא ייתן לו אם ריק)
                                        setLastName("")
                                    } else {
                                        setErrorCode(response.data.errorCode);//אם לא הצליחה, תשנה את השגיאה המתאימה בסטייט
                                        // מציגים את זה בריטרן של app ב conditional rendering (למעלה)
                                    }

                                })
                        }}>
                        Add
                    </button>
                </div>
                {
                    users.map(item => {//מרנדר איברים בזה אחר זה... (רק שם פרטי כפי שכתוב בשורה 82)
                        return (
                            <div>
                                {item.firstName}
                            </div>
                        )
                    })
                }

            </div>
        </>
    )
}

export default App

//
// אם אני אצור מחלקה User עם שדות שם פרטי שם משפחה מספר טלפון ויוזרניים וגטרים וסטרים ובנאי...
// ובמחלקה של השרת GeneralController ניצור נתיב /get-user עם מתודה getUser() שמחזירה יוזר שבתוכה אני מגדירה אובייקט יוזר עם השדות על ידי הבנאי ואז מחזירה אותו. - מה ש spring Boot יודעת לעשות זה להתייחס לאובייקט כג'ייסון! לא משנה אם הוא שטוח או מורכב. זה יוצג לי בדפדפן כגייסון  כשאני שמה localhost/get-user
//
// אם היה לי אובייקט מורכב שמכיל עוד אובייקט עם שדות בתור שדה או מערך כלשהו בתור שדה אז הספרייה תדע להראות לי את זה לג'ייסון בהתאם למבנה!//

//החלק העיקרי של השיעור - למנוע מהנדיפת המידע
//ולכן נשתמש במסדי נתונים ונשמור שם את המידע שלי
//בנוסף גם כתבתי במחלקה של הג'נרל קונטרולר (היא יוצרת רשימה ריקה וכל פעם שהשרת מתתאתחל אז הרשימה מתאפסת ואנחנו לא נרצה זאת
//תזכורת -> רלציוני ולא רלציוני
//רלציוני - יחסי, טבלאות...
//לא רלציוני - ג'ייסונים
//בתכלס אין יותר טוב, נצטרך את שניהם ולכן עדיף תמיד ליצור את 2 סוגי המסדי נתונים
//שי עשה קיצור דרך עם הארגון טבלאות (אעשה צילומי מסך)

//דבר ראשון -> ליצור את המסדי נתונים עם הפרטים שצריך (משתמש ROOT סיסמה מה שנרצה..)
//חשוב ליצור את המסדי נתונים בתוך השרת! לא כאן בקליינט!
//דבר שני -> ליצור סכמה עם איזשהו שם
//דבר שלישי -> לאחר שיצרנו את הסכמה ניצור את הטבלה
//יש טכנולוגיה שיודעת לקחת את הקוד של השאילתא והופכת אותה לטבלה (יהיה צילום מסך)
//לאחר שיצרתי טבלה ואת כל העמודות, וגם קישתרי מפתח ראשי, יצרתי עמודה בשם יוזרניים ועשיתי לו יוניק קי
//זה כדי שלא נסמוך על הקליינט לגמרי, בכל מקרה השם משתמש אמור להיות ייחודי

//נרצה לעשות שאילתא שפונה למסדי נתונים ויוצרת שם רשומה חדשה
//ולכן יש מחלקה מיוחדת שנקראת DBUTILS שכל השאילתות מועברות דרך המחלקה הזאת
//אני עוברת לכתוב הערות במחלקה הזאת אז זה הסוף פה.
