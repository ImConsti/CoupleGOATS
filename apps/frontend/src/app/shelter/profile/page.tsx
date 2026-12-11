import "../../globals.css";
import NavigationBar from "@/components/navigationBar";
import ProfileEditor from "@/components/profileEditor";

export default function ProfilePage() {
    return (
        <main>
            <NavigationBar userType="shelter"/>
            <ProfileEditor role="shelter"/>
        </main>
    );
}
