import "../../globals.css";
import NavigationBar from "@/components/navigationBar";
import ProfileEditor from "@/components/profileEditor";

export default function ProfilePage() {
    return (
        <main>
            <NavigationBar userType="user"/>
            <ProfileEditor role="user"/>
        </main>
    );
}
