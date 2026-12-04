import { Box, Container } from "@mui/material";
import Person from "@mui/icons-material/Person";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";

const Profile = () => {
  return (
    <Box>
      <PageHeader icon={<Person />} title="Profil" />
      <Container maxWidth="md" sx={{ py: 3 }}>
        <ProfileForm />
      </Container>
    </Box>
  );
};
export default Profile;
