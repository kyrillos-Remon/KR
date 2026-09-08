import { db, auth } from './firebase-config.js';
import { collection, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "index.html";
    } else {
        loadDashboardData();
    }
});

async function loadDashboardData() {
    const container = document.getElementById("data-container");
    if (!container) return;
    
    container.textContent = "";

    try {
        const querySnapshot = await getDocs(collection(db, "items"));
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const itemElement = createCardElement(docSnap.id, data);
            container.appendChild(itemElement);
        });
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

function createCardElement(id, data) {
    const card = document.createElement("div");
    card.className = "card-item";

    const title = document.createElement("h3");
    title.textContent = data.title || "بدون عنوان";

    const description = document.createElement("p");
    description.textContent = data.description || "";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "حذف";
    deleteBtn.className = "btn-delete";
    deleteBtn.addEventListener("click", () => handleDelete(id, card));

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(deleteBtn);

    return card;
}

async function handleDelete(id, element) {
    if (confirm("هل أنت تأكد من إجراء الحذف؟")) {
        try {
            await deleteDoc(doc(db, "items", id));
            element.remove();
        } catch (error) {
            console.error("Error deleting item:", error);
        }
    }
}